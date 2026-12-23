import {
  HubConnectionBuilder,
  LogLevel,
  HttpTransportType,
  HubConnectionState,
} from '@microsoft/signalr';

export const isConnectionAlive = () => {
  return connection.state === HubConnectionState.Connected;
};

const getConnection = () => {
  return connection;
};

let connection = null;

export const stopConnection = () => {
  const currentConnection = getConnection();
  currentConnection.stop();
  connection = null;
};

export const initConnection = async ({ url, listeners, afterInitCallback }) => {
  if (connection) return connection;

  connection = new HubConnectionBuilder()
    .withUrl(url, {
      transport: HttpTransportType.WebSockets,
    })
    .configureLogging(LogLevel.Information)
    .build();

  connection.onreconnected(() => {
    console.log('onreconnected');
  });

  connection.onclose(async () => {
    console.log('Connection closed!!!!!!!!!!!!');
    try {
      await connection.start();
      console.log('SignalR restarted');
    } catch (e) {
      console.error('Restart failed', e);
    }
  });

  try {
    await connection.start();
    console.log('SignalR connected');
    afterInitCallback();
  } catch (err) {
    console.error('SignalR connection failed:', err);
  }

  listeners.forEach(({ callback, target }) => {
    connection.on(target, callback);
  });

  return connection;
};

export const invoke = async (method, ...args) => {
  const connection = getConnection();

  if (!connection) {
    throw new Error('SignalR: connection not initialized yet');
  }
  try {
    return await connection.invoke(method, ...args);
  } catch (err) {
    console.error('SignalR invoke error:', err);
  }
};
