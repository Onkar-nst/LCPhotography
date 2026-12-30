/**
 * The table still files some photographs under a label that was entered by mistake.
 * Each one is listed here under the category it belongs to.
 */
const MISTAKE = "utsav";

const files: Record<string, string[]> = {
  Nature: [
    "DSC_9721.jpg", "DSC_9564.jpg", "DSC_22b.jpg", "DSC_7410.jpg", "DSC_22z.jpg", "DSC_9711.jpg",
    "DSC_9018.jpg", "DSC_9554.jpg", "DSC_9700.jpg", "DSC_8379.jpg", "DSC_0289.jpg", "DSC_0262.jpg",
    "DSC_8461.jpg", "DSC_5734.jpg", "DSC_9092.jpg", "DSC_22n.jpg", "DSC_9099.jpg", "DSC_7254.jpg",
    "DSC_23r.jpg", "DSC_7403.jpg", "DSC_9169.jpg", "DSC_7448.jpg", "DSC_9960.jpg", "DSC_7414.jpg", "DSC_9656 (1).jpg",
    "DSC_0408.jpg", "DSC_8361.jpg", "DSC_9951.jpg", "DSC_7551.jpg", "DSC_0127 (1).jpg",
    "DSC_2194.jpg", "DSC_7865.jpg", "DSC_9433.jpg", "DSC_7005.jpg", "DSC_7553.jpg", "DSC_0274.jpg",
    "DSC_7208.jpg", "DSC_9784.jpg", "DSC_7236.jpg", "DSC_9710.jpg", "DSC_9717.jpg", "DSC_2689.jpg",
    "DSC_9177.jpg", "DSC_1730.jpg", "DSC_0322.jpg",
  ],
  Street: [
    "DSC_9129.jpg", "DSC_73h.jpg", "DSC_9519.jpg", "DSC_9397.jpg", "DSC_5312fin.jpg", "DSC_8435.jpg",
    "DSC_19k.jpg", "DSC_0394.jpg", "DSC_7539.jpg", "DSC_9538.jpg", "DSC_9541.jpg", "DSC_9012.jpg",
    "DSC_9379.jpg", "DSC_0047.jpg", "DSC_2053.jpg", "DSC_9041.jpg", "DSC_9613.jpg", "DSC_9231.jpg",
    "DSC_0251.jpg", "DSC_9428.jpg", "DSC_0261.jpg", "DSC_9423.jpg", "DSC_04y.jpg", "DSC_9751.jpg",
    "DSC_5270fin.jpg", "DSC_22c.jpg", "DSC_9165.jpg", "DSC_0086.jpg", "DSC_0396.jpg", "DSC_8451.jpg",
    "DSC_7558.jpg", "DSC_04t.jpg", "DSC_2320.jpg", "DSC_5035fin.jpg", "DSC_5960.jpg", "DSC_7311.jpg",
    "DSC_8266.jpg",
  ],
  Food: [
    "DSC_2589fin.jpg", "DSC_9090.jpg", "DSC_9851 (1).jpg", "DSC_9847 (1).jpg", "DSC_0548.jpg", "DSC_9857.jpg",
    "DSC_2564fin.jpg",
  ],
  Portrait: [
    "DSC_5321.jpg", "DSC_0557.jpg",
  ],
  Animal: [
    "DSC_2558.jpg", "DSC_0907.jpg",
  ],
};

const corrected = new Map(Object.entries(files).flatMap(([category, names]) => names.map((name) => [name, category] as const)));

/** The category to show for a row. An unlisted photo with the mistaken label only appears under "All". */
export function categoryOf(url: string, category: string | null): string | null {
  const name = category?.trim() || null;
  if (name?.toLowerCase() !== MISTAKE) return name;
  return corrected.get(decodeURIComponent(url.split("/").pop() ?? "")) ?? null;
}
