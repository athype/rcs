import { describe, expect, it } from "vite-plus/test";
import { mount } from "@vue/test-utils";
import StatusPill from "../ui/StatusPill.vue";

describe("StatusPill", () => {
  it("renders icon and default label for open status", () => {
    const wrapper = mount(StatusPill, { props: { status: "open" } });
    expect(wrapper.text()).toContain("Accepting applications");
    expect(wrapper.find("svg").exists()).toBe(true);
    expect(wrapper.classes()).toContain("status-pill--open");
  });

  it("renders icon and default label for contact status", () => {
    const wrapper = mount(StatusPill, { props: { status: "contact" } });
    expect(wrapper.text()).toContain("Contact the clan");
    expect(wrapper.find("svg").exists()).toBe(true);
    expect(wrapper.classes()).toContain("status-pill--contact");
  });

  it("renders icon and default label for closed status", () => {
    const wrapper = mount(StatusPill, { props: { status: "closed" } });
    expect(wrapper.text()).toContain("Not accepting");
    expect(wrapper.find("svg").exists()).toBe(true);
    expect(wrapper.classes()).toContain("status-pill--closed");
  });
});
