const createOrderStream = (onUpdate) => {
  const token = localStorage.getItem('token');
  if (!token || typeof EventSource === 'undefined') {
    return null;
  }

  const streamUrl = `${api.getStreamUrl('/orders/stream')}?token=${encodeURIComponent(token)}`;
  const source = new EventSource(streamUrl);

  source.addEventListener('order-update', (event) => {
    try {
      const payload = JSON.parse(event.data);
      onUpdate(payload);
    } catch (error) {
      console.error('Failed to parse order update:', error);
    }
  });

  source.onerror = () => {
    console.warn('Order stream disconnected. Browser will retry automatically.');
  };

  return source;
};

window.realtime = {
  createOrderStream,
};
