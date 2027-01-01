// Dedicated Giri scenes help children recognise the four Primary activities.
import { activityArtHtml } from '../components/activityArt.js';
const scenes = {
  grammar: 'grammar',
  vocab: 'vocabulary',
  castle: 'cloze-castle',
  vault: 'word-vault',
};
export function landmark(kind) {
  return activityArtHtml(scenes[kind], 64);
}
