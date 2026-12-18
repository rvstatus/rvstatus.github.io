const path = require("path");
const webpack = require("webpack");
const dotenv = require("dotenv");
const HtmlWebpackPlugin = require("html-webpack-plugin");

// Load environment variables from the project-root .env file.
const env = dotenv.config().parsed || {};

module.exports = {
  mode: "development",

  entry: "./src/Index.tsx",

  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "bundle.js",
    clean: true,
    publicPath: "/",
  },

  resolve: {
    extensions: [".tsx", ".ts", ".js"],
  },

  module: {
    rules: [
      {
        test: /\.tsx?$/,
        exclude: /node_modules/,
        use: "ts-loader",
      },
    ],
  },

  plugins: [
    new HtmlWebpackPlugin({
      template: "./public/index.html",
    }),

    // Make frontend environment variables available in the browser.
    new webpack.DefinePlugin({
      "process.env.REACT_APP_HOST": JSON.stringify(
        env.REACT_APP_HOST || "http://localhost:5000",
      ),
      "process.env.REACT_APP_API_PREFIX": JSON.stringify(
        env.REACT_APP_API_PREFIX || "/api",
      ),
    }),
  ],

  devServer: {
    port: 3000,
    open: true,
    hot: true,
    historyApiFallback: true,
    static: {
      directory: path.resolve(__dirname, "public"),
    },
  },
};
