import { defineConfig } from 'rollup';
import typescript from '@rollup/plugin-typescript';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import replace from '@rollup/plugin-replace';
import babel from '@rollup/plugin-babel';
import json from '@rollup/plugin-json';

export default defineConfig([
  {
    input: 'src/content-scripts/content-script.ts',
    output: {
      file: 'dist/content-script.js',
      format: 'iife'
    },
    plugins: [
      typescript(),
      resolve(),
      commonjs()
    ]
  },
  {
    input: 'src/content-scripts/amazon-cart.tsx',
    output: {
      file: 'dist/amazon-cart.js',
      format: 'iife',
      name: 'AmazonCartWidget'
    },
    plugins: [
      json(),
      replace({
        'process.env.NODE_ENV': JSON.stringify('production'),
        preventAssignment: true
      }),
      typescript({
        tsconfig: './tsconfig.json',
        declaration: false
      }),
      babel({
        babelHelpers: 'bundled',
        extensions: ['.ts', '.tsx', '.js', '.jsx'],
        exclude: 'node_modules/**'
      }),
      resolve({
        browser: true,
        preferBuiltins: false
      }),
      commonjs({
        include: /node_modules/
      })
    ]
  }
]);