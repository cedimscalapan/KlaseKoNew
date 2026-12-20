import {finish} from './postbuild.js'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
export default {preprocess:vitePreprocess(),kit:{adapter:{name:'tsekna-static',async adapt(builder){
builder.rimraf('build');builder.writeClient('build');builder.writePrerendered('build');finish()
}}}}
