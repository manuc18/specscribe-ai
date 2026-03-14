import fs from 'fs';
import path from 'path';

// This running on server-side only
export async function getPromptTemplate(promptName: string): Promise<string> {
    try {
        const promptPath = path.join(process.cwd(), 'prompts', `${promptName}.md`);
        const fileContent = await fs.promises.readFile(promptPath, 'utf-8');

        // Simple frontmatter parsing (we could use a library, but regex is fine for now)
        const content = fileContent.replace(/---[\s\S]*?---/, '').trim();
        return content;
    } catch (error) {
        console.error(`Error loading prompt ${promptName}:`, error);
        throw new Error(`Prompt template not found: ${promptName}`);
    }
}

export const PROMPTS = {
    SOAP_GENERATOR: 'derma-scribe-system',
    LESION_ANALYZER: 'lesion-analyzer',
    CODE_SUGGESTER: 'code-suggester',
} as const;
