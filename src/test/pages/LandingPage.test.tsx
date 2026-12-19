import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import LandingPage from "../../pages/LandingPage";
import { faq, features, steps } from "../../data/LandingPage";

describe("LandingPage", () => {
    afterEach(() => {
        cleanup();
    });

    it("renders the hero and links visitors to sign up or the features section", () => {
        render(<LandingPage />);

        expect(screen.getByText(/Improve your job search/)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Get Started" })).toHaveAttribute("href", "/signup");
        expect(screen.getByRole("link", { name: "Learn More" })).toHaveAttribute("href", "#features");
    });

    it("links the landing navigation to existing page sections", () => {
        const { container } = render(<LandingPage />);

        expect(screen.getByRole("link", { name: "Features" })).toHaveAttribute("href", "#features");
        expect(screen.getByRole("link", { name: "How It Works" })).toHaveAttribute(
            "href",
            "#how-it-works"
        );
        expect(screen.getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "#faq");
        expect(screen.getByRole("link", { name: "Log In" })).toHaveAttribute("href", "/login");
        expect(container.querySelector("#features")).toBeInTheDocument();
        expect(container.querySelector("#how-it-works")).toBeInTheDocument();
        expect(container.querySelector("#faq")).toBeInTheDocument();
    });

    it("renders every feature and how-it-works step from the landing-page data", () => {
        const { container } = render(<LandingPage />);
        const featuresSection = container.querySelector("#features") as HTMLElement;
        const stepsSection = container.querySelector("#how-it-works") as HTMLElement;

        for (const feature of features) {
            expect(within(featuresSection).getByRole("heading", { name: feature.title }))
                .toBeInTheDocument();
            expect(within(featuresSection).getByText(feature.desc)).toBeInTheDocument();
        }

        for (const step of steps) {
            expect(within(stepsSection).getByRole("heading", { name: step.header }))
                .toBeInTheDocument();
            expect(within(stepsSection).getByText(step.desc)).toBeInTheDocument();
        }
    });

    it("renders each FAQ question and its answer", () => {
        const { container } = render(<LandingPage />);
        const faqSection = container.querySelector("#faq") as HTMLElement;
        const normalizeWhitespace = (text: string) => text.replace(/[\s\u00a0]+/g, " ").trim();

        for (const item of faq) {
            expect(within(faqSection).getByRole("heading", { name: item.q })).toBeInTheDocument();
            expect(within(faqSection).getByText((_content, element) =>
                element?.tagName === "P" &&
                normalizeWhitespace(element.textContent ?? "") === normalizeWhitespace(item.a)
            )).toBeInTheDocument();
        }
    });
});
