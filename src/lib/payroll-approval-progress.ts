export const payrollApprovalStages = ["hr", "finance", "ceo"] as const;
export const payrollStageLabels = { hr: "Head of HR", finance: "Finance", ceo: "CEO" };
export type PayrollStage = typeof payrollApprovalStages[number];
export type PayrollReview = { stage: string; decision: string; reviewedAt: string; note?: string | null };

export function payrollApprovalProgress(status: string, reviews: readonly PayrollReview[]) {
  return payrollApprovalStages.map(stage => {
    const review = reviews.find(item => item.stage === stage &&
      (item.decision === "approved" || item.decision === "rejected"));
    const state = review?.decision === "approved" ? "Approved" : review?.decision === "rejected" ? "Rejected"
      : status === `awaiting_${stage}` ? "Awaiting review" : status === "rejected" ? "Not reached" : "Not recorded";
    return { stage, label: payrollStageLabels[stage], state, review };
  });
}
