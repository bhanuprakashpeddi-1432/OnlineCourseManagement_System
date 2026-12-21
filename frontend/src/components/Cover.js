const topics = [
  ['Programming', /java(?!script)|python|coding|programming|computer|data|sql/i],
  ['Design', /design|illustration|drawing|typography/i],
  ['Photography', /photo|camera|film/i],
  ['Web development', /web|react|html|css|javascript/i],
  ['Writing', /writ|fiction|literature/i],
  ['Productivity', /time|productivity|planning/i],
];

export function topic(title) {
  return topics.find(([, pattern]) => pattern.test(title))?.[0] || 'Other';
}

export default function Cover({ title }) {
  const index = topics.findIndex(([name]) => name === topic(title));
  return <div aria-hidden="true" className={'print print-' + (index < 0 ? 4 : index)} />;
}
