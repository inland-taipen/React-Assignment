// Shared Expo config for every week. app.json holds the common settings;
// this file only picks which week's routes (src/app folder) to run.
//
//   npm run week1   -> week1/src/app  (Assignments 1–5)
//   npm run week2   -> week2/src/app  (Assignments 6–10)
const WEEKS = ['week1', 'week2'];

module.exports = ({ config }) => {
  const week = process.env.WEEK ?? 'week2';
  if (!WEEKS.includes(week)) {
    throw new Error(`WEEK must be one of ${WEEKS.join(', ')} (got "${week}")`);
  }
  return {
    ...config,
    plugins: config.plugins.map((plugin) =>
      plugin === 'expo-router' ? ['expo-router', { root: `./${week}/src/app` }] : plugin,
    ),
  };
};
