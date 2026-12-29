// ========================================
// BREW & BITE CAFE - SERVER
// Serves the website and saves orders to PostgreSQL.
// No login or signup required.
// ========================================

const path = require('path');
const fs = require('fs');
const express = require('express');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = path.join(__dirname, '..');

if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set. postgres://user:123@localhost:5432/brew_bite');
    process.exit(1);
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Set DATABASE_SSL=true if your hosted Postgres requires SSL (e.g. Neon, Supabase, Render)
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false
});

// ----------------------------------------
// Product price list.
// The server's copy is the source of truth, so prices sent from the browser are never trusted.
// Keep this in sync with js/script.js when you change the menu.
// ----------------------------------------
const PRODUCTS = {
    'signature-coffee':        { name: 'Signature Coffee',          price: 450 },
    'fresh-croissants':        { name: 'Fresh Croissants',          price: 350 },
    'chocolate-cake':          { name: 'Chocolate Cake',            price: 550 },
    'classic-cappuccino':      { name: 'Classic Cappuccino',        price: 400 },
    'iced-coffee':             { name: 'Iced Coffee',               price: 450 },
    'frappuccino':             { name: 'Caramel Frappuccino',       price: 550 },
    'cinnamon-rolls':          { name: 'Cinnamon Rolls',            price: 350 },
    'bakery-items':            { name: 'Classic Bakery Favourites', price: 450 },
    'chocolate-chip-cookies':  { name: 'Chocolate Chip Cookies',    price: 250 },
    'red-velvet-cupcake':      { name: 'Red Velvet Cupcake',        price: 300 },
    'blueberry-muffins':       { name: 'Blueberry Muffins',         price: 320 },
    'chocolate-donut':         { name: 'Chocolate Donut',           price: 220 },
    'classic-cheesecake':      { name: 'Classic Cheesecake',        price: 500 },
    'apple-pie':               { name: 'Apple Pie',                 price: 400 },
    'classic-hot-chocolate':   { name: 'Classic Hot Chocolate',     price: 380 }
};

const PAYMENT_METHODS = ['Cash on Delivery', 'Card Payment'];
const MAX_QUANTITY = 99;
const MAX_LINES = 50;

// ----------------------------------------
// Validation
// ----------------------------------------
function validateOrder(body) {
    if (!body || typeof body !== 'object') {
        return 'Invalid request.';
    }

    const customer = body.customer || {};
    const fullName = String(customer.fullName || '').trim();
    const phone = String(customer.phone || '').trim();
    const email = String(customer.email || '').trim();
    const address = String(customer.address || '').trim();

    if (fullName.length < 2 || fullName.length > 100) {
        return 'Please enter a valid full name.';
    }
    if (!/^\+?[0-9\s\-()]{7,20}$/.test(phone)) {
        return 'Please enter a valid phone number.';
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return 'Please enter a valid email address.';
    }
    if (address.length < 5 || address.length > 300) {
        return 'Please enter a valid delivery address.';
    }
    if (!PAYMENT_METHODS.includes(body.payment)) {
        return 'Please choose a payment method.';
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
        return 'Your order is empty.';
    }
    if (body.items.length > MAX_LINES) {
        return 'Too many items in one order.';
    }

    for (const item of body.items) {
        if (!item || !Object.prototype.hasOwnProperty.call(PRODUCTS, item.id)) {
            return 'One of the products is not available.';
        }
        if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY) {
            return 'Invalid quantity.';
        }
    }

    return null;
}

// ----------------------------------------
// App setup
// ----------------------------------------
const app = express();

app.set('trust proxy', 1);
app.use(express.json({ limit: '20kb' }));

// Limit how fast one visitor can place orders (no login, so this is the main abuse protection)
const orderLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many orders from this connection. Please try again in a few minutes.' }
});

// Only expose the website folders, never server files or .env
app.use('/html', express.static(path.join(ROOT_DIR, 'html')));
app.use('/css', express.static(path.join(ROOT_DIR, 'css')));
app.use('/js', express.static(path.join(ROOT_DIR, 'js')));
app.use('/images', express.static(path.join(ROOT_DIR, 'images')));
app.get('/', (req, res) => res.redirect('/html/index.html'));

app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ ok: false });
    }
});

// ----------------------------------------
// POST /api/orders
// Saves a customer order. Prices are recalculated on the server.
// ----------------------------------------
app.post('/api/orders', orderLimiter, async (req, res) => {
    const error = validateOrder(req.body);
    if (error) {
        return res.status(400).json({ error });
    }

    const customer = req.body.customer;
    const fullName = customer.fullName.trim();
    const phone = customer.phone.trim();
    const email = customer.email.trim();
    const address = customer.address.trim();
    const payment = req.body.payment;

    const lines = req.body.items.map(function (item) {
        const product = PRODUCTS[item.id];
        return {
            productId: item.id,
            name: product.name,
            unitPrice: product.price,
            quantity: item.quantity,
            lineTotal: product.price * item.quantity
        };
    });

    const totalAmount = lines.reduce(function (sum, line) {
        return sum + line.lineTotal;
    }, 0);

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const orderResult = await client.query(
            `INSERT INTO orders
                (customer_name, phone, email, address, payment_method, total_amount)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id, created_at`,
            [fullName, phone, email, address, payment, totalAmount]
        );

        const orderId = orderResult.rows[0].id;

        for (const line of lines) {
            await client.query(
                `INSERT INTO order_items
                    (order_id, product_id, product_name, unit_price, quantity, line_total)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [orderId, line.productId, line.name, line.unitPrice, line.quantity, line.lineTotal]
            );
        }

        await client.query('COMMIT');

        res.status(201).json({
            orderId: orderId,
            totalAmount: totalAmount,
            createdAt: orderResult.rows[0].created_at
        });
    } catch (err) {
        await client.query('ROLLBACK').catch(function () {});
        console.error('Failed to save order:', err);
        res.status(500).json({ error: 'Could not save your order. Please try again.' });
    } finally {
        client.release();
    }
});

// Return JSON for malformed JSON bodies and other unexpected errors
app.use(function (err, req, res, next) {
    if (err.type === 'entity.parse.failed' || err.type === 'entity.too.large') {
        return res.status(400).json({ error: 'Invalid order data.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Something went wrong.' });
});

// ----------------------------------------
// Start: create tables, then listen
// ----------------------------------------
async function start() {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await pool.query(schemaSql);

    app.listen(PORT, function () {
        console.log('Brew & Bite running at http://localhost:' + PORT);
    });
}

start().catch(function (err) {
    console.error('Could not connect to the database or create tables:', err.message);
    process.exit(1);
});
