import { PageState } from '@/components/feedback/page-state';
import { HomeLink } from '@/components/home-link';
import type { CountryResolutionResponse } from '@cartiva/schemas/country';
import { Clock, Globe, Rocket, ShieldAlert } from 'lucide-react';

type CountryAvailabilityResolution = Exclude<
  CountryResolutionResponse,
  { action: 'ALLOW' | 'SELECT_LANGUAGE' }
>;

interface CountryAvailabilityProps {
  resolution: CountryAvailabilityResolution;
}

const availabilityConfig = {
  COUNTRY_UNAVAILABLE: {
    icon: Globe,
    title: 'Country unavailable',
    description: 'Cartiva Admin is currently unavailable in this region.',
  },
  COMING_SOON: {
    icon: Rocket,
    title: "We're expanding soon",
    description: 'We are preparing to launch Cartiva Admin in this region.',
  },
  SERVICE_SUSPENDED: {
    icon: Clock,
    title: 'Service temporarily unavailable',
    description: 'Cartiva Admin is temporarily suspended in this region.',
  },
  ACCESS_RESTRICTED: {
    icon: ShieldAlert,
    title: 'Access restricted',
    description: 'Access to Cartiva Admin is currently restricted in this region.',
  },
} as const;

export function CountryAvailability({ resolution }: CountryAvailabilityProps) {
  const config = availabilityConfig[resolution.action];
  const Icon = config.icon;

  return (
    <PageState
      icon={<Icon />}
      label="Regional availability"
      title={config.title}
      description={config.description}
    >
      <HomeLink />
    </PageState>
  );
}
