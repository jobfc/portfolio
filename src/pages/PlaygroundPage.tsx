import { K8sHpaSimulator } from '@/components/playground/K8sHpaSimulator';
import { RoboticsArmPlayground } from '@/components/playground/RoboticsArmPlayground';
import { CloudTopologyPlayground } from '@/components/playground/CloudTopologyPlayground';
import { PageMeta } from '@/components/common/PageMeta';

export function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8">
      <PageMeta
        title="Interactive Playground — Job F C"
        description="Interactive engineering simulations: Kubernetes HPA autoscaler, 3-DOF robotic arm forward kinematics, and cloud architecture explorer."
      />

      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
        Interactive Engineering Playground
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-white">
        Live browser demonstrations
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a1a1aa]">
        Working client-side technical demonstrations covering autoscaling control loops, planar
        robotics kinematics, and cloud topology inspection. Simulations are labeled explicitly.
      </p>

      <div className="mt-10 space-y-10">
        <K8sHpaSimulator />
        <RoboticsArmPlayground />
        <CloudTopologyPlayground />
      </div>
    </div>
  );
}
