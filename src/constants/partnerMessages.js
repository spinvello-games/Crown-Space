// How each partner's page writes its messages. The game itself always uses
// its own event names, only this file knows about the partner's format.
//
// toPartner:   game event -> message for the partner, null = do not send
// fromPartner: partner's message -> { type, payload }, null = ignore
//
// A partner that is not listed, or lists only one function, uses the default.

export const defaultMessages = {
  toPartner: (type, payload) => ({ type, payload }),
  fromPartner: data => ({ type: data?.type, payload: data?.payload }),
};

// The key is PartnerId from the game url. Example:
//
// 25: {
//   toPartner: (type, payload) => {
//     switch (type) {
//       case 'balanceChanged':
//         return { event: 'BALANCE', amount: payload.balance };
//       case 'exit':
//         return 'closeGame';
//       default:
//         return null;
//     }
//   },
//   fromPartner: data =>
//     data?.event === 'MUTE'
//       ? { type: 'setSound', payload: { enabled: !data.value } }
//       : null,
// },
export const partnerMessages = {};
