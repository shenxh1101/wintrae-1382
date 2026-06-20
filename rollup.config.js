import { readFileSync } from 'fs';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import typescript from '@rollup/plugin-typescript';
import postcss from 'rollup-plugin-postcss';
import { terser } from 'rollup-plugin-terser';

const pkg = JSON.parse(readFileSync('./package.json', 'utf-8'));

const banner = `/*!
 * ${pkg.name} v${pkg.version}
 * ${pkg.description}
 * (c) ${new Date().getFullYear()}
 * Released under the ${pkg.license} License.
 */`;

export default [
  {
    input: 'src/index.ts',
    output: {
      name: 'ReturnProgressSDK',
      file: pkg.browser,
      format: 'umd',
      banner,
      sourcemap: true,
      globals: {}
    },
    plugins: [
      resolve(),
      commonjs(),
      typescript({
        tsconfig: './tsconfig.json',
        declaration: false
      }),
      postcss({
        extract: 'style.css',
        minimize: true,
        sourceMap: true
      }),
      terser({
        format: {
          comments: /^!/
        }
      })
    ]
  },
  {
    input: 'src/index.ts',
    output: [
      {
        file: pkg.module,
        format: 'esm',
        banner,
        sourcemap: true
      },
      {
        file: pkg.main,
        format: 'cjs',
        banner,
        sourcemap: true,
        exports: 'named'
      }
    ],
    external: [],
    plugins: [
      resolve(),
      commonjs(),
      typescript({
        tsconfig: './tsconfig.json',
        declaration: false
      }),
      postcss({
        extract: 'style.css',
        minimize: true,
        sourceMap: true
      })
    ]
  }
];
