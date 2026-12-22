/** Legge un file (es. logo PNG) come data URL */
export const readFileAsDataURL = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Avvia il download di un file con il nome indicato */
export const downloadBlob = (blob: Blob, fileName: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = fileName;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Il download parte subito dopo il clic: l'indirizzo va liberato con calma
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

/** Giornata in forma adatta a un nome di file: "3° - 4°" → "3-4" */
const cleanMatchday = (titleNumber: string): string =>
  (titleNumber || 'matchday').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '') || 'fitet';

/** Nome file di una storia, es. "storia-matchday-ascatt-5-d3.png" */
export const buildStoryFileName = (titleNumber: string, slug: string): string =>
  `storia-matchday-ascatt-${cleanMatchday(titleNumber)}-${slug}.png`;

/** Nome file di un post, es. "post-risultati-ascatt-6-maschile.png" */
export const buildPostFileName = (titleNumber: string, slug: string): string =>
  `post-risultati-ascatt-${cleanMatchday(titleNumber)}-${slug}.png`;
