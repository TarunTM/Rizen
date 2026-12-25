/** A whole number that changes when the text changes. Tells us if two long texts are the same. */
export function fingerprint(text: string): number {
  let result = 0;
  for (let i = 0; i < text.length; i++) {
    result = (Math.imul(result, 31) + text.charCodeAt(i)) | 0;
  }
  return result;
}
