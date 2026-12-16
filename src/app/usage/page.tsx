"use client";

import { useState } from "react";
import { BarChart3, TrendingUp, TrendingDown, Minus, Download, Calendar, Filter, Users, Cpu, DollarSign } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Button, StatGrid, DataTable } from "@/components/ui";
import { usageStats, usageByCustomer, usageByEndpoint, type UsageByCustomer, type UsageByEndpoint } from "@/lib/mock";

const TrendIcon = ({ trend }: { trend: "up" | "down" | "stable" }) => {
  if (trend === "up") return <TrendingUp size={14} className="text-healthy" />;
  if (trend === "down") return <TrendingDown size={14} className="text-ember" />;
  return <Minus size={14} className="text-muted" />;
};

export default function UsagePage() {
  const [activeTab, setActiveTab] = useState<"customers" | "endpoints">("customers");
  const [dateRange, setDateRange] = useState("30d");

  const totalCustomerCost = usageByCustomer.reduce((sum, c) => sum + c.cost, 0);
  const totalEndpointCost = usageByEndpoint.reduce((sum, e) => sum + e.cost, 0);

  return (
    <AppShell
      section="OPERATE"
      title="Usage Analytics"
      action={{ label: "Export report", icon: Download, onClick: () => {} }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={usageStats} />

        {/* Date range selector */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Button
              variant={activeTab === "customers" ? "primary" : "secondary"}
              size="small"
              icon={Users}
              onClick={() => setActiveTab("customers")}
            >
              By Customer
            </Button>
            <Button
              variant={activeTab === "endpoints" ? "primary" : "secondary"}
              size="small"
              icon={Cpu}
              onClick={() => setActiveTab("endpoints")}
            >
              By Endpoint
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-muted" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="h-9 px-3 bg-card border border-line rounded-sm text-body text-ink"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="ytd">Year to date</option>
            </select>
          </div>
        </div>

        {/* Usage chart placeholder */}
        <Card>
          <div className="p-4">
            <p className="text-label-mono text-muted mb-4">USAGE OVER TIME</p>
            <div className="h-48 bg-panel rounded-sm flex items-center justify-center">
              <div className="text-center">
                <BarChart3 size={48} className="mx-auto text-muted mb-2" />
                <p className="text-body text-muted">Usage chart visualization</p>
                <p className="text-body-small text-muted">Requests, tokens, and cost over time</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Usage by Customer */}
        {activeTab === "customers" && (
          <Card>
            <SectionHeader
              title="Usage by Customer"
              subtitle="Token consumption and cost attribution"
            />
            <DataTable
              keyField="customer"
              columns={[
                {
                  key: "customer",
                  header: "Customer",
                  className: "w-40",
                  render: (row: UsageByCustomer) => (
                    <span className="text-body-strong text-ink">{row.customer}</span>
                  )
                },
                {
                  key: "requests",
                  header: "Requests",
                  className: "w-28 text-right",
                  render: (row: UsageByCustomer) => (
                    <span className="text-number-medium text-ink">{row.requests.toLocaleString()}</span>
                  )
                },
                {
                  key: "tokens",
                  header: "Tokens",
                  className: "w-32 text-right",
                  render: (row: UsageByCustomer) => (
                    <span className="text-number-medium text-ink">{(row.tokens / 1000000000).toFixed(2)}B</span>
                  )
                },
                {
                  key: "cost",
                  header: "Cost",
                  className: "w-28 text-right",
                  render: (row: UsageByCustomer) => (
                    <span className="text-number-medium text-ink">${row.cost.toLocaleString()}</span>
                  )
                },
                {
                  key: "share",
                  header: "Share",
                  className: "w-24",
                  render: (row: UsageByCustomer) => {
                    const share = (row.cost / totalCustomerCost) * 100;
                    return (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-panel rounded-full overflow-hidden">
                          <div
                            className="h-full bg-ember rounded-full"
                            style={{ width: `${share}%` }}
                          />
                        </div>
                        <span className="text-body-small text-muted w-10">{share.toFixed(0)}%</span>
                      </div>
                    );
                  }
                },
                {
                  key: "trend",
                  header: "Trend",
                  className: "w-20",
                  render: (row: UsageByCustomer) => (
                    <div className="flex items-center gap-1">
                      <TrendIcon trend={row.trend} />
                      <span className="text-body-small text-muted">{row.trend}</span>
                    </div>
                  )
                },
                {
                  key: "topEndpoint",
                  header: "Top Endpoint",
                  render: (row: UsageByCustomer) => (
                    <span className="text-body-small text-muted">{row.topEndpoint}</span>
                  )
                }
              ]}
              data={usageByCustomer}
              footer={[
                <span key="total" className="text-body-strong">Total</span>,
                <span key="requests" className="text-number-medium text-right block">
                  {usageByCustomer.reduce((sum, c) => sum + c.requests, 0).toLocaleString()}
                </span>,
                <span key="tokens" className="text-number-medium text-right block">
                  {(usageByCustomer.reduce((sum, c) => sum + c.tokens, 0) / 1000000000).toFixed(2)}B
                </span>,
                <span key="cost" className="text-number-medium text-right block">
                  ${totalCustomerCost.toLocaleString()}
                </span>,
                "",
                "",
                ""
              ]}
            />
          </Card>
        )}

        {/* Usage by Endpoint */}
        {activeTab === "endpoints" && (
          <Card>
            <SectionHeader
              title="Usage by Endpoint"
              subtitle="Resource consumption per endpoint"
            />
            <DataTable
              keyField="endpoint"
              columns={[
                {
                  key: "endpoint",
                  header: "Endpoint",
                  className: "w-40",
                  render: (row: UsageByEndpoint) => (
                    <span className="text-body-strong text-ink">{row.endpoint}</span>
                  )
                },
                {
                  key: "requests",
                  header: "Requests",
                  className: "w-28 text-right",
                  render: (row: UsageByEndpoint) => (
                    <span className="text-number-medium text-ink">{row.requests.toLocaleString()}</span>
                  )
                },
                {
                  key: "tokens",
                  header: "Tokens",
                  className: "w-32 text-right",
                  render: (row: UsageByEndpoint) => (
                    <span className="text-number-medium text-ink">{(row.tokens / 1000000000).toFixed(2)}B</span>
                  )
                },
                {
                  key: "cost",
                  header: "Cost",
                  className: "w-28 text-right",
                  render: (row: UsageByEndpoint) => (
                    <span className="text-number-medium text-ink">${row.cost.toLocaleString()}</span>
                  )
                },
                {
                  key: "share",
                  header: "Share",
                  className: "w-24",
                  render: (row: UsageByEndpoint) => {
                    const share = (row.cost / totalEndpointCost) * 100;
                    return (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-panel rounded-full overflow-hidden">
                          <div
                            className="h-full bg-ember rounded-full"
                            style={{ width: `${share}%` }}
                          />
                        </div>
                        <span className="text-body-small text-muted w-10">{share.toFixed(0)}%</span>
                      </div>
                    );
                  }
                },
                {
                  key: "avgLatency",
                  header: "Avg Latency",
                  className: "w-28 text-right",
                  render: (row: UsageByEndpoint) => (
                    <span className={`text-number-medium ${row.avgLatency > 500 ? "text-amber-600" : "text-ink"}`}>
                      {row.avgLatency}ms
                    </span>
                  )
                },
                {
                  key: "costPerRequest",
                  header: "Cost/Request",
                  className: "w-28 text-right",
                  render: (row: UsageByEndpoint) => (
                    <span className="text-body-small text-muted">
                      ${(row.cost / row.requests * 1000).toFixed(2)}/1K
                    </span>
                  )
                }
              ]}
              data={usageByEndpoint}
              footer={[
                <span key="total" className="text-body-strong">Total</span>,
                <span key="requests" className="text-number-medium text-right block">
                  {usageByEndpoint.reduce((sum, e) => sum + e.requests, 0).toLocaleString()}
                </span>,
                <span key="tokens" className="text-number-medium text-right block">
                  {(usageByEndpoint.reduce((sum, e) => sum + e.tokens, 0) / 1000000000).toFixed(2)}B
                </span>,
                <span key="cost" className="text-number-medium text-right block">
                  ${totalEndpointCost.toLocaleString()}
                </span>,
                "",
                "",
                ""
              ]}
            />
          </Card>
        )}

        {/* Budget alerts */}
        <Card>
          <SectionHeader
            title="Budget Alerts"
            subtitle="Configure spending thresholds"
          />
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between p-4 bg-panel rounded-sm">
              <div>
                <p className="text-body-strong text-ink">Monthly budget</p>
                <p className="text-body-small text-muted">Alert when spending exceeds threshold</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-number-medium text-ink">$18,420 / $25,000</p>
                  <p className="text-body-small text-muted">73.7% used</p>
                </div>
                <div className="w-32 h-2 bg-card rounded-full overflow-hidden">
                  <div className="h-full bg-ember-text rounded-full" style={{ width: "73.7%" }} />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border border-line rounded-sm">
              <div>
                <p className="text-body-strong text-ink">Per-customer limit</p>
                <p className="text-body-small text-muted">Acme Corp approaching limit</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-number-medium text-ink">$4,250 / $5,000</p>
                  <p className="text-body-small text-amber-600">85% used - Alert sent</p>
                </div>
                <Button variant="secondary" size="small">Configure</Button>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border border-line rounded-sm">
              <div>
                <p className="text-body-strong text-ink">Daily anomaly detection</p>
                <p className="text-body-small text-muted">Alert on unusual spending patterns</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="px-2 py-0.5 bg-healthy/10 text-healthy rounded text-body-small font-medium">Active</span>
                <Button variant="secondary" size="small">Configure</Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Forecast */}
        <Card>
          <div className="p-4">
            <p className="text-label-mono text-muted mb-4">COST FORECAST</p>
            <div className="grid grid-cols-3 gap-6">
              <div className="p-4 bg-panel rounded-sm">
                <p className="text-body-small text-muted">Projected end of month</p>
                <p className="text-number-large text-ink">$24,200</p>
                <p className="text-body-small text-healthy">Under budget by $800</p>
              </div>
              <div className="p-4 bg-panel rounded-sm">
                <p className="text-body-small text-muted">Average daily cost</p>
                <p className="text-number-large text-ink">$614</p>
                <p className="text-body-small text-muted">Based on last 30 days</p>
              </div>
              <div className="p-4 bg-panel rounded-sm">
                <p className="text-body-small text-muted">Cost per 1K requests</p>
                <p className="text-number-large text-ink">$7.68</p>
                <p className="text-body-small text-healthy">-12% from last month</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
