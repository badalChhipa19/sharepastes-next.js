export function getCurrentTime(headers) {
  const TEST_MODE = process.env.TEST_MODE === "1";
  const testNow = headers.get("x-test-now-ms");
  if (TEST_MODE && testNow) {
    return parseInt(testNow, 10);
  }
  return Date.now();
}
