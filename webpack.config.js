const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
const webpack = require('webpack');
const dotenv = require('dotenv');
const fs = require('fs');

module.exports = env => {
  // If no environment is passed, default to "dev"
  const envName = env?.environment || 'dev';
  const envFilePath = path.resolve(__dirname, `env.${envName}`);

  // Load variables from env.dev or env.prd
  const envVars = dotenv.parse(fs.readFileSync(envFilePath));

  // Convert env key/values for DefinePlugin
  const defineEnvVars = Object.keys(envVars).reduce((acc, key) => {
    acc[`process.env.${key}`] = JSON.stringify(envVars[key]);
    return acc;
  }, {});

  return {
    entry: './src/index.js',
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'bundle[contenthash].js',
      clean: true,
    },
    resolve: {
      extensions: ['.js', '.jsx'],
    },
    module: {
      rules: [
        {
          test: /\.(js|jsx)$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: [
                ['@babel/preset-env', { targets: 'defaults' }],
                ['@babel/preset-react', { runtime: 'automatic' }],
              ],
            },
          },
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader'],
        },
        {
          test: /\.html$/i,
          include: path.resolve(__dirname, 'src'),
          loader: 'html-loader',
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: './public/index.html',
      }),
      new webpack.DefinePlugin(defineEnvVars),
      new CopyPlugin({
        patterns: [
          {
            from: path.resolve(__dirname, 'public'),
            to: path.resolve(__dirname, 'dist'),
            globOptions: {
              ignore: ['**/index.html'],
            },
          },
        ],
      }),
    ],
    devServer: {
      static: [path.join(__dirname, 'dist'), path.join(__dirname, 'public')],
      port: 3000,
      open: true,
      hot: true,
    },
    mode: envName === 'prd' ? 'production' : 'development',
  };
};
