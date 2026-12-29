import type { ReferralPacket } from "./referral-review";

export const DEMO_REFERRALS: ReferralPacket[] = [
    {
        id: "demo-dermatology",
        label: "Dermatology referral",
        documents: [
            {
                id: "fax-p1",
                source: "Referral fax · page 1",
                text: "Referral DEMO-A\nRequested service: Dermatology consultation\nCallback phone: (202) 555-0147",
            },
            {
                id: "fax-p2",
                source: "Referral fax · page 2",
                text: "Intake details\nInsurance carrier: Example Silver Plan",
            },
            {
                id: "portal-old",
                source: "Payer portal · prior response",
                text: "Prior authorization status: Pending",
                superseded: true,
            },
            {
                id: "portal-current",
                source: "Payer portal · updated response",
                text: "Prior authorization status: Not required",
            },
        ],
    },
    {
        id: "demo-imaging",
        label: "Imaging referral with conflicting responses",
        documents: [
            {
                id: "fax",
                source: "Referral fax · page 1",
                text: "Requested service: Imaging consultation\nPayer: Example Green Plan",
            },
            {
                id: "portal",
                source: "Payer portal excerpt",
                text: "Prior authorization status: Pending",
            },
            {
                id: "message",
                source: "Payer message",
                text: "Prior authorization status: Approved\nScheduling team prefers email.",
            },
        ],
    },
];
