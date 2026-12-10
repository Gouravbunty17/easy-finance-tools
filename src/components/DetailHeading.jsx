import React, { createContext, useContext } from 'react';

// Only registered-account calculator detail sections opt into these levels.
// Other consumers retain the original heading hierarchy and styling.
const DetailHeadingContext = createContext(false);
export function DetailHeadingScope({ children }) {
  return <DetailHeadingContext.Provider value={true}>{children}</DetailHeadingContext.Provider>;
}
export function SectionHeading(props) {
  const Tag = useContext(DetailHeadingContext) ? 'h3' : 'h2';
  return <Tag {...props} />;
}
export function SectionSubheading(props) {
  const Tag = useContext(DetailHeadingContext) ? 'h4' : 'h3';
  return <Tag {...props} />;
}
