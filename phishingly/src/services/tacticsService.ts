import {
  BADGE_DEFINITIONS,
  CYBERSECURITY_TIPS,
  TACTICS_GUIDE,
} from '../data/tactics';
import { BadgeDefinition, CyberTipItem, TacticsGuideItem } from '../models';

export function searchTacticsGuide(query: string): TacticsGuideItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return TACTICS_GUIDE;
  }
  return TACTICS_GUIDE.filter(
    (item) =>
      item.category.toLowerCase().includes(normalized) ||
      item.summary.toLowerCase().includes(normalized) ||
      item.howAttackersDoIt.toLowerCase().includes(normalized)
  );
}

export function getAllBadges(): BadgeDefinition[] {
  return BADGE_DEFINITIONS;
}

export function getBadgeById(id: string): BadgeDefinition | undefined {
  return BADGE_DEFINITIONS.find((badge) => badge.id === id);
}

export function getCyberSecurityTips(query = ''): CyberTipItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return CYBERSECURITY_TIPS;
  }
  return CYBERSECURITY_TIPS.filter(
    (tip) =>
      tip.title.toLowerCase().includes(normalized) ||
      tip.category.toLowerCase().includes(normalized) ||
      tip.guidance.toLowerCase().includes(normalized)
  );
}
