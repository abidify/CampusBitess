const clients = new Map();
let nextClientId = 1;

const writeEvent = (res, event, payload) => {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
};

const resolveId = (value) => {
  if (!value) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  if (value._id) {
    return value._id.toString();
  }

  return value.toString();
};

const subscribeToOrderEvents = (user, res) => {
  const clientId = nextClientId++;
  const heartbeat = setInterval(() => {
    res.write(': keep-alive\n\n');
  }, 25000);

  clients.set(clientId, {
    id: clientId,
    role: user.role,
    userId: user._id.toString(),
    res,
    heartbeat,
  });

  writeEvent(res, 'connected', {
    ok: true,
    role: user.role,
    userId: user._id,
    timestamp: new Date().toISOString(),
  });

  return () => {
    const client = clients.get(clientId);
    if (client) {
      clearInterval(client.heartbeat);
      clients.delete(clientId);
    }
  };
};

const shouldReceiveOrderEvent = (client, order) => {
  if (client.role === 'admin') {
    return true;
  }

  if (client.role === 'delivery') {
    return true;
  }

  return resolveId(order.customer) === client.userId;
};

const publishOrderEvent = (type, order) => {
  for (const client of clients.values()) {
    if (!shouldReceiveOrderEvent(client, order)) {
      continue;
    }

    writeEvent(client.res, 'order-update', {
      type,
      orderId: order._id,
      orderNumber: order.orderNumber,
      status: order.status,
      customer: resolveId(order.customer),
      deliveryBoy: resolveId(order.deliveryBoy),
      timestamp: new Date().toISOString(),
    });
  }
};

module.exports = {
  subscribeToOrderEvents,
  publishOrderEvent,
};
