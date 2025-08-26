import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import sass from "rollup-plugin-sass";
import terser from "@rollup/plugin-terser";
import serve from "rollup-plugin-serve";
import livereload from "rollup-plugin-livereload";
import del from "rollup-plugin-delete";
import postcss from "postcss";
import cssnano from "cssnano";

/**
 * Plugin para remover o JS gerado a partir da entry de SCSS
 * (ex.: "styles.js"). Mantém apenas o "dist/styles.css".
 */
function dropCssEntryJs(fileBaseName = "main") {
  return {
    name: "drop-css-entry-js",
    generateBundle(_opts, bundle) {
      for (const [fileName, chunk] of Object.entries(bundle)) {
        const isChunk = chunk && chunk.type === "chunk";
        const isCssEntryChunk =
          isChunk &&
          // quando a entry é "src/styles.scss", o nome do chunk vira "styles"
          chunk.name === fileBaseName;

        // remove "styles.js" (ou equivalente com hash)
        if (isCssEntryChunk && fileName.endsWith(".js")) {
          delete bundle[fileName];
        }
      }
    }
  };
}

const isDev = process.env.NODE_ENV === "development";

/**
 * 1) JS bundle (IIFE) — sem code-splitting
 */
const jsConfig = {
  input: "src/index.js",
  output: {
    file: "dist/bundle.js",
    format: "iife",
    name: "App",
    sourcemap: isDev
  },
  plugins: [
    // limpa a pasta dist somente em build (não em dev)
    !isDev &&
      del({
        targets: "dist/*",
        runOnce: true, // garante que roda apenas uma vez
        verbose: true
      }),
    resolve(),
    commonjs(),
    ...(isDev
      ? [
          serve({
            contentBase: ["."],
            host: "localhost",
            port: 5173,
            open: true,
            historyApiFallback: true
          }),
          livereload({
            watch: ["dist", "src/**/*.js", "src/**/*.scss"],
            delay: 200
          })
        ]
      : [terser()])
  ],
  watch: { clearScreen: false }
};

/**
 * 2) CSS build — compila SCSS sem importar no JS
 *    (usa um formato suportado; não será carregado no HTML como script)
 */

const cssConfig = {
  input: "src/scss/main.scss",
  plugins: [
    sass({
      output: "dist/css/main.css",
      options: { sourcemap: isDev },
      processor: (css) => {
        return postcss([cssnano()]).process(css, { from: undefined }).then(r => r.css);
      }
    }),
    // 🔑 remove o JS da entry de SCSS
    dropCssEntryJs("main")
  ],
  // precisa de 'dir' para o modo watch/dev, mas o JS é removido pelo plugin acima
  output: { dir: "dist" },
  watch: { clearScreen: false }
};

export default [jsConfig, cssConfig];