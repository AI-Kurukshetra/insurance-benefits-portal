import type { Provider } from "../../lib/types";
import ProviderCard from "./ProviderCard";

export default function ProviderList({ providers }: { providers: Provider[] }) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      {providers.map((provider) => (
        <ProviderCard key={provider.id} provider={provider} />
      ))}
    </div>
  );
}
