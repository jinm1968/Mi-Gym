// Tiny dependency-free i18n. English source strings are the keys; locale files in
// src/locales/ map them to translations. Every language except the default is a chunk fetched on
// switch (Vite code-splits each import.meta.glob entry); the default, pt, is imported below.
// Exercise instructions come from packs in src/instr/ (one per language), fetched with the locale
// when the language is set — they are the bulk of the download, so they stay out of the main chunk.
import { useSyncExternalStore } from 'react'
// es (español) es el idioma por defecto y se carga desde el inicio; los demás idiomas se
// descargan solo al cambiarlos en Ajustes.
import esDict from '../locales/es.js'

// Idiomas disponibles. El primero (es) es el idioma por defecto de la app.
export const LANGS = {
  es: 'Español', en: 'English', de: 'Deutsch', fr: 'Français',
  it: 'Italiano', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', zh: '中文',
  ko: '한국어', hi: 'हिन्दी'
}
// Idiomas con instrucciones de ejercicios traducidas (src/instr/).
export const INSTR_LANGS = ['en', 'es', 'fr', 'it', 'tr', 'ru', 'zh', 'hi', 'pl', 'ko']
const DATE_LOCALES = {
  en: 'en-GB', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', it: 'it-IT',
  pl: 'pl-PL', tr: 'tr-TR', ru: 'ru-RU', zh: 'zh-CN', ko: 'ko-KR', hi: 'hi-IN'
}

// es (y su paquete de nombres de ejercicios) ya va en el bloque principal por el import de arriba.
const localePacks = import.meta.glob(['../locales/*.js', '!../locales/es*.js'])
const instrPacks = import.meta.glob('../instr/*.js')

let lang = 'es'
let dict = esDict           // ya cargado por el import de arriba
let instr = null            // { exId: [steps] } for the current language, null = English
let version = 0
const subs = new Set()
const notify = () => { version++; subs.forEach(f => f()) }

export const getLang = () => lang
export const dateLocale = () => DATE_LOCALES[lang] || 'es-ES'

// Translate a source string; {0},{1}… are replaced with args (also on the English fallback).
export function t(s, ...args) {
  let v = dict[s] || s
  for (let i = 0; i < args.length; i++) v = v.replaceAll('{' + i + '}', args[i])
  return v
}
// Instructions for an exercise in the current language (English steps as fallback).
export const instrFor = ex => (instr && instr[ex.id]) || ex.st || []

export async function setLang(l) {
  if (!LANGS[l]) l = 'es'
  if (l === lang && version > 0) return
  lang = l
  try {
    dict = l === 'en' ? {} : l === 'es' ? esDict : (await localePacks['../locales/' + l + '.js']()).default
    instr = l === 'en' || !INSTR_LANGS.includes(l) ? null : (await instrPacks['../instr/' + l + '.js']()).default
  } catch (e) { dict = l === 'es' ? esDict : {}; instr = null }
  notify()
}

// Re-renders the subscribing component (and its children) whenever the language changes.
export function useLang() {
  return useSyncExternalStore(fn => { subs.add(fn); return () => subs.delete(fn) }, () => version)
}
