import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import webpack from "webpack";
import dotenv from "dotenv";
import HtmlWebpackPlugin from "html-webpack-plugin";

const envVars = dotenv.config().parsed ?? {};

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default (env, argv) => {
  const isProduction = argv.mode === "production";

  return {
    entry: "./src/main.tsx",
    resolve: {
      alias: {
        "@": resolve(__dirname, "src")
      },
      extensions: [".tsx", ".ts", ".js", ".jsx"],
    },
    output: {
      path: resolve(__dirname, "dist"),
      filename: isProduction ? "[name].[contenthash].js" : "[name].js",
      clean: true
    },
    module: {
      rules: [
        {
          test: /\.(js|jsx|ts|tsx)$/,
          exclude: /node_modules/,
          use: {
            loader: "babel-loader",
          }
        },
        {
          test: /\.html$/i,
          loader: "html-loader"
        },
        {
          test: /\.css$/i,
          use: ["style-loader", "css-loader"]
        },
        {
          test: /\.(png|svg|jpg|jpeg|gif)$/i,
          type: "asset/resource"
        },
        {
          test: /\.(mp3|wav|ogg|flac|aac)$/i,
          type: "asset/resource"
        },
        {
          test: /\.json$/,
          type: "json"
        }
      ]
    },
    plugins: [
      new HtmlWebpackPlugin({ template: "./index.html" }),
      new webpack.DefinePlugin(
        Object.fromEntries(
          Object.entries(envVars).map(([key, value]) => [
            `process.env.${key}`,
            JSON.stringify(value)
          ])
        )
      )
    ],
    devServer: {
      port: 3000,
      static: {
        directory: join(__dirname, "public")
      },
      compress: true,
      hot: true,
      liveReload: false,
      historyApiFallback: true
    },
    optimization: {
      splitChunks: {
        chunks: "all"
      }
    },
    devtool: isProduction ? false : "source-map"
  };
};
