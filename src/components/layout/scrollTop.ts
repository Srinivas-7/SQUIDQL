/** Inner pages scroll inside the app frame, the others scroll the window. */
export const scrollTop = () => {
  document.querySelector('.ap-body')?.scrollTo({ top: 0 });
  window.scrollTo({ top: 0, behavior: 'instant' });
};
