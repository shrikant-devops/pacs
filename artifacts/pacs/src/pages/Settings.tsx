import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function Settings() {
  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
        <p className="text-muted-foreground mt-1">Configure application defaults and integrations</p>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="w-full justify-start border-b border-border rounded-none bg-transparent p-0">
          <TabsTrigger value="general" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">General</TabsTrigger>
          <TabsTrigger value="dicom" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">DICOM Nodes</TabsTrigger>
          <TabsTrigger value="hl7" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">HL7 / EMR</TabsTrigger>
          <TabsTrigger value="security" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Security</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general" className="pt-6">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>Organization Details</CardTitle>
              <CardDescription>Primary contact and identification information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Organization Name</Label>
                  <Input defaultValue="Enterprise PACS Network" />
                </div>
                <div className="space-y-2">
                  <Label>Support Email</Label>
                  <Input defaultValue="support@pacs.local" />
                </div>
              </div>
              <Button>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="dicom" className="pt-6 space-y-6">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>Local AE Title</CardTitle>
              <CardDescription>Configuration for the internal DICOM listener.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>AE Title</Label>
                  <Input defaultValue="ENTERPRISE_PACS" />
                </div>
                <div className="space-y-2">
                  <Label>Port</Label>
                  <Input defaultValue="104" type="number" />
                </div>
                <div className="space-y-2">
                  <Label>Host</Label>
                  <Input defaultValue="0.0.0.0" disabled />
                </div>
              </div>
              <Button>Update Node</Button>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>Remote Nodes</CardTitle>
              <CardDescription>Configured modalities and peer PACS systems.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground border border-dashed border-border rounded-md p-8 text-center">
                DICOM Node management is read-only in this demo.
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="pt-6">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>Security Policies</CardTitle>
              <CardDescription>Manage password rules and session timeouts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Require MFA</Label>
                  <div className="text-sm text-muted-foreground">Force multi-factor authentication for all clinical staff.</div>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Auto-logout</Label>
                  <div className="text-sm text-muted-foreground">Terminate session after 15 minutes of inactivity.</div>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Audit Logging</Label>
                  <div className="text-sm text-muted-foreground">Record all study views and report modifications.</div>
                </div>
                <Switch defaultChecked disabled />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
