// Talks to the page that embeds the game in an iframe.
// The message format of each partner is in constants/partnerMessages.js
import { defaultMessages, partnerMessages } from '../constants/partnerMessages';
import { getQueryParams } from '../helpers';

const { PartnerId } = getQueryParams();
const { toPartner, fromPartner } = {
  ...defaultMessages,
  ...partnerMessages[PartnerId],
};

const listeners = new Map();

const isEmbedded = () => window.parent !== window;

const handleMessage = ({ source, data }) => {
  // only the parent page may send messages to the game
  if (!isEmbedded() || source !== window.parent) return;

  const message = fromPartner(data);
  if (!message) return;

  listeners.get(message.type)?.forEach(callback => callback(message.payload));
};

// Returns a function that stops listening
export const initFrontendIntegration = () => {
  window.addEventListener('message', handleMessage);
  return () => window.removeEventListener('message', handleMessage);
};

// Any page can embed the game and read these messages: never send tokens here
export const sendToFrontend = (type, payload) => {
  if (!isEmbedded()) return;

  const message = toPartner(type, payload);
  if (message === null) return;

  window.parent.postMessage(message, '*');
};

// Returns a function that removes the listener
export const onFrontendMessage = (type, callback) => {
  if (!listeners.has(type)) listeners.set(type, new Set());
  listeners.get(type).add(callback);
  return () => listeners.get(type).delete(callback);
};
