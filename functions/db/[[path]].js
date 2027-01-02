// /db/* -> Neon Data API
import { relay, tail } from '../_lib/relay.js';
const TO = 'https://ep-noisy-sound-bhkzq04y.apirest.c-10.eu-central-1.aws.neon.tech/neondb/rest/v1/';
export const onRequest = ({ request, params }) => relay(request, TO + tail(params.path) + new URL(request.url).search);
