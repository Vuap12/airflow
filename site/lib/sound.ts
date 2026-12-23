"use client";

const STORAGE_KEY = "airflow:sound";
const OFF = "0";
const ON = "1";

let isOff = false;

/** Whether the person asked this page to be quiet. */
export function isMuted(): boolean {
  return isOff;
}

/** Bring back the choice of an earlier visit. */
export function restore(): void {
  try {
    isOff = window.localStorage.getItem(STORAGE_KEY) === OFF;
  } catch {
    isOff = false;
  }
}

/** Turn the sounds of the page on or off, and remember it where the browser allows. */
export function setMuted(value: boolean): void {
  isOff = value;
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? OFF : ON);
  } catch {
    /* private browsing: the choice lasts for this visit */
  }
}
