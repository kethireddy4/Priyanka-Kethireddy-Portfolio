/** The real resume PDF, if one has been added to src/assets/resume/ (any *.pdf name). Never a placeholder. */
const files = import.meta.glob('/src/assets/resume/*.pdf', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
export const resumeUrl: string | null = Object.values(files)[0] ?? null
export const resumeFileName = 'Priyanka-Kethireddy-Resume.pdf'
