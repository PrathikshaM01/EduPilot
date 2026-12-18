export async function getRecommendations(studentProfile) {
  const response = await fetch("/api/recommendations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(studentProfile),
  });

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Unable to generate recommendations.");
  }

  return data;
}
