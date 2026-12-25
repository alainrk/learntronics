/* { English text: Italian text }, one file for each part of the app. See scripts/translate.mjs */
const files = import.meta.glob('./*.json', { eager: true, import: 'default' })
export default Object.assign({}, ...Object.values(files))
