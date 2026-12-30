import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { monthAndYear } from "../expenses/format";
import { toMonthString } from "../expenses/summary";
import {
    useGetProfileQuery,
    useUpdateProfileMutation,
} from "../profile/profileApi";
import { useSendReportMutation } from "./sharingApi";

function ReportSettings() {
    const { data: profile } = useGetProfileQuery();
    const [updateProfile, update] = useUpdateProfileMutation();
    const [sendReport, sending] = useSendReportMutation();

    // Shown at once, without waiting for the server
    const [choice, setChoice] = useState<boolean>();

    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    const setMonthlyReport = async (monthly_report: boolean) => {
        setChoice(monthly_report);
        const { error } = await updateProfile({ monthly_report });
        if (error) {
            setChoice(undefined);
            toast.error("Could not save this. Please try again.");
        }
    };
    const send = async () => {
        const { error } = await sendReport(toMonthString(lastMonth));
        if (error) toast.error("Could not send the report. Please try again.");
        else toast.success("Report sent. Check your email.");
    };

    return (
        <div className="grid justify-items-start gap-4">
            <label className="flex items-center gap-3 text-sm">
                <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={choice ?? profile?.monthly_report ?? false}
                    disabled={!profile || update.isLoading}
                    onChange={(event) => setMonthlyReport(event.target.checked)}
                />
                Email me my report every month
            </label>
            <Button
                variant="outline"
                disabled={sending.isLoading}
                onClick={send}
            >
                {sending.isLoading && <Spinner />}
                Send me {monthAndYear(lastMonth)} now
            </Button>
        </div>
    );
}

export default ReportSettings;
