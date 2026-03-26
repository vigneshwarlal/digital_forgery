import { Card } from "@/components/ui/card";
import { ShieldCheck, Target, Activity, FileText } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  return (
    <div className="flex flex-col space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white mt-8 sm:mt-0">Overview</h1>
          <p className="text-zinc-500 mt-1 dark:text-zinc-400">System metrics and recent verification activity.</p>
        </div>
        <Link href="/upload" className="mt-6 sm:mt-0">
          <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white shadow-xl hover:shadow-2xl transition-all rounded-full px-8">
            <ShieldCheck className="w-5 h-5 mr-2" />
            Verify New Document
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard title="Total Scanned" value="1,248" icon={FileText} trend="+12%" />
        <StatsCard title="Forged Detected" value="84" icon={Activity} trend="+2%" />
        <StatsCard title="Avg. Confidence" value="98.4%" icon={Target} trend="+0.5%" />
        <StatsCard title="Pending Review" value="12" icon={ShieldCheck} trend="-3" />
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold mb-6 text-zinc-900 dark:text-white">Recent Activity</h2>
        <Card className="p-2 sm:p-6 bg-white/40 dark:bg-black/40">
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/60 dark:hover:bg-zinc-800/50 transition-colors duration-200">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-900/60 dark:to-blue-900/20 shadow-inner flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">Passport_Scan_{1054 + i}.jpg</h4>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Processed {i * 12} mins ago</span>
                  </div>
                </div>
                <div>
                  <span className={`px-4 py-1.5 rounded-full text-xs font-bold shadow-sm ${i === 2 ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400' : (i === 4 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400' : 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400')}`}>
                    {i === 2 ? 'High Risk' : (i === 4 ? 'Warning' : 'Auto Approved')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, trend }: { title: string, value: string, icon: any, trend: string }) {
  const isPositive = trend.startsWith("+");
  return (
    <Card className="p-6 flex flex-col items-start hover:-translate-y-1 hover:shadow-lg transition-all duration-400 group relative overflow-hidden cursor-default">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-50 to-transparent dark:from-blue-900/10 rounded-full blur-3xl -mr-16 -mt-16 transition-transform group-hover:scale-150 duration-700"></div>
      <div className="flex items-center justify-between w-full mb-6 relative">
        <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-2xl text-zinc-700 dark:text-zinc-300 shadow-sm transition-colors group-hover:bg-blue-600 group-hover:text-white duration-300">
          <Icon className="w-5 h-5" />
        </div>
        <span className={`text-xs font-bold px-3 py-1 rounded-full shadow-sm backdrop-blur-md ${isPositive ? "bg-green-100/80 text-green-700 dark:bg-green-900/50 dark:text-green-400" : "bg-red-100/80 text-red-700 dark:bg-red-900/50 dark:text-red-400"}`}>
          {trend}
        </span>
      </div>
      <h3 className="text-4xl font-bold text-zinc-900 dark:text-white mb-2 relative tracking-tight">{value}</h3>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium relative">{title}</p>
    </Card>
  );
}
