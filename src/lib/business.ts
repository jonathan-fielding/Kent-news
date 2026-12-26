/** Safe for client components: nothing here reads files. */

/** The agency's own wording for each rating. */
export const ratingWords: Record<string, string> = {
  "5": "very good",
  "4": "good",
  "3": "generally satisfactory",
  "2": "some improvement necessary",
  "1": "major improvement necessary",
  "0": "urgent improvement necessary",
};

/** Points given for each part of an inspection. Fewer is better. */
export const scoreWords: Record<number, string> = {
  0: "Very good",
  5: "Good",
  10: "Generally satisfactory",
  15: "Improvement necessary",
  20: "Major improvement necessary",
  25: "Urgent improvement necessary",
  30: "Urgent improvement necessary",
};

export const kindName = (kind: string) => kind.replaceAll("/", ", ");

/** The readable part can change with the name. The id at the end does not. */
export function businessSlug({ id, business }: { id: string; business: string }) {
  const name = business.normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return name ? `${name}-${id}` : id;
}

export const businessPath = (town: string, b: { id: string; business: string }) => `/${town}/businesses/${businessSlug(b)}`;
