require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Stripe = require('stripe');
const { nanoid } = require('nanoid');

const { plans } = require('./plans');
const { createOrder, updateOrder, getOrder } = require('./db');
const { provisionESIM } = require('./esimProvider');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
const app = express();

app.use(cors());

// -----------------------------------------------------------------------
// IMPORTANT: the Stripe webhook route needs the raw request body to verify
// the signature, so it must be registered BEFORE express.json(). Every
// other route below it can use the normal JSON parser.
// -----------------------------------------------------------------------
app.post('/api/webhook/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata.orderId;
    const planId = session.metadata.planId;
    const customerEmail = session.customer_details?.email;

    // Respond to Stripe immediately, then provision in the background.
    // Provisioning can take a few seconds and Stripe expects a fast 200.
    res.status(200).json({ received: true });

    try {
      const plan = plans[planId];
      const esim = await provisionESIM(plan, customerEmail);
      updateOrder(orderId, { status: 'issued', esim, customerEmail });
      console.log(`eSIM issued for order ${orderId}`);
    } catch (err) {
      console.error(`Provisioning failed for order ${orderId}:`, err.message);
      updateOrder(orderId, { status: 'failed', error: err.message });
    }
    return;
  }

  res.status(200).json({ received: true });
});

app.use(express.json());

// -----------------------------------------------------------------------
// 1. Frontend calls this when the customer clicks "Buy eSIM".
//    Returns a Stripe Checkout URL to redirect the browser to.
// -----------------------------------------------------------------------
app.post('/api/checkout/create-session', async (req, res) => {
  const { planId } = req.body;
  const plan = plans[planId];

  if (!plan) {
    return res.status(400).json({ error: `Unknown planId: ${planId}` });
  }

  const orderId = nanoid(12);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${plan.country} eSIM — ${plan.data} / ${plan.validity}`,
            },
            unit_amount: plan.price,
          },
          quantity: 1,
        },
      ],
      metadata: { orderId, planId },
      success_url: `${process.env.CLIENT_SUCCESS_URL}?orderId=${orderId}`,
      cancel_url: process.env.CLIENT_CANCEL_URL,
    });

    createOrder(orderId, { planId, stripeSessionId: session.id });

    res.json({ checkoutUrl: session.url, orderId });
  } catch (err) {
    console.error('Failed to create checkout session:', err.message);
    res.status(500).json({ error: 'Could not start checkout' });
  }
});

// -----------------------------------------------------------------------
// 2. Frontend polls this after redirecting back from Stripe, until
//    status flips from "pending" to "issued" (or "failed").
// -----------------------------------------------------------------------
app.get('/api/orders/:orderId', (req, res) => {
  const order = getOrder(req.params.orderId);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

// -----------------------------------------------------------------------
// Plan catalog, so the frontend can fetch it instead of hardcoding it.
// -----------------------------------------------------------------------
app.get('/api/plans', (req, res) => {
  res.json(plans);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Roam backend running on http://localhost:${PORT}`);
  console.log(`eSIM provider mode: ${process.env.ESIM_PROVIDER || 'mock'}`);
});
