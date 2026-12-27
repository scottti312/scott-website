import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/kit/vite';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://kit.svelte.dev/docs/integrations#preprocessors
	// for more information about preprocessors
	preprocess: vitePreprocess(),

	kit: {
		// Named here because this version of the adapter only knows Node 16 and 18, which Vercel has retired.
		adapter: adapter({ runtime: 'nodejs24.x' })
	}
};

export default config;
