/**
 * Saves text as a file through the browser's own download, built on the device from a blob, so
 * nothing is sent anywhere (NFR-2). On Android the file lands in Downloads (A-9).
 */
export function downloadFile(name: string, text: string): void {
  const url = URL.createObjectURL(
    new Blob([text], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  // The download has started from the click; the blob is no longer needed after this turn.
  setTimeout(() => {
    URL.revokeObjectURL(url)
  })
}
