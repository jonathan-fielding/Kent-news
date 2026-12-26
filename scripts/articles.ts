/** Writes news articles for anything new in data/, without fetching. Usage: npm run articles */
import { writeArticles } from "../src/lib/articles";

writeArticles().then(({ added, corrected }) => console.log(`articles: ${added} new, ${corrected} corrected`)).catch((error) => {
  console.error(error);
  process.exit(1);
});
