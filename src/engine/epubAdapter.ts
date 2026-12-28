import type { FormatAdapter } from './bookModel';
import { inspectEpub } from './epubPackage';
import { projectEpub } from './epubContent';

export const epubAdapter: FormatAdapter = {
  async parse(bytes, fallbackTitle, task) {
    const pkg=await inspectEpub(bytes);
    const result=await projectEpub(pkg,task);
    return {layout:'reflow',title:pkg.title||fallbackTitle,author:pkg.author,
      cover:result.cover,chapters:result.chapters,warnings:result.warnings,publication:pkg.publication,readingToc:result.readingToc,supplementalToc:result.supplementalToc};
  }
};
