import {
  generateSimulatedAIResponse
} from "../data/mockAIChatData";
import {
  SAMPLE_EXTRACTED_HACKATHONS,
  generateMockHackathonPlan
} from "../data/mockPlannerData";

/**
 * Clean frontend-only service abstraction.
 * Simulated async methods allow future backend APIs to drop in cleanly
 * without rewriting page or component logic.
 */
export const mockPlatformService = {
  async simulateAIExtract(url = "") {
    await new Promise((r) => setTimeout(r, 250));
    const lower = url.toLowerCase();
    const matched =
      SAMPLE_EXTRACTED_HACKATHONS.find(
        (item) => item.matchKeyword !== "default" && lower.includes(item.matchKeyword)
      ) || SAMPLE_EXTRACTED_HACKATHONS[1];
    return { ...matched };
  },

  async generateAIPlan(formData) {
    await new Promise((r) => setTimeout(r, 300));
    return generateMockHackathonPlan(formData);
  },

  async requestAIReply(promptText, contextType, contextTarget) {
    await new Promise((r) => setTimeout(r, 420));
    return generateSimulatedAIResponse(promptText, contextType, contextTarget);
  },

  computeSmartAssignments(task, members = []) {
    const reqSkills = (task?.requiredSkills || []).map((s) => s.toLowerCase());
    return members
      .map((member) => {
        const memberSkills = (member.skills || []).map((s) => s.toLowerCase());
        const matchedSkills = reqSkills.filter((skill) =>
          memberSkills.some((ms) => ms.includes(skill) || skill.includes(ms))
        );
        const skillRatio =
          reqSkills.length > 0 ? matchedSkills.length / reqSkills.length : 0.5;
        const capacityScore = (member.availableCapacity || 35) / 100;
        const perfScore = (member.onTimeRate || 85) / 100;
        const rawScore = skillRatio * 0.55 + capacityScore * 0.25 + perfScore * 0.2;

        let matchTier = "Moderate Match";
        if (rawScore >= 0.72) matchTier = "High Match";
        else if (rawScore >= 0.52) matchTier = "Good Match";

        const reasons = [];
        if (matchedSkills.length > 0) {
          reasons.push(
            `Matches required skills: ${matchedSkills
              .map((s) => s.replace(/\b\w/g, (c) => c.toUpperCase()))
              .join(", ")}.`
          );
        } else {
          reasons.push(`Brings complementary ${member.role} perspective.`);
        }
        reasons.push(
          member.availableCapacity >= 45
            ? `Available capacity is high (${member.availableCapacity}% free).`
            : `Current workload is ${member.currentWorkload}% (${member.availableCapacity}% capacity).`
        );
        reasons.push(member.previousPerformance || "Consistent completion history.");

        return {
          member,
          matchTier,
          score: Math.round(rawScore * 100),
          reasons
        };
      })
      .sort((a, b) => b.score - a.score);
  }
};
