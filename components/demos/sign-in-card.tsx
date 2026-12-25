"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { BuildingApartmentTwoIcon, KeyLeftIcon } from "@pikaicons/core-free";
import { Button } from "@/components/dashlet/button";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { SignInCard } from "@/components/dashlet/sign-in-card";

const wait = () => new Promise(done => setTimeout(done, 600));

export default function Demo() {
  const [way, setWay] = React.useState("");
  return (
    <div className="w-full max-w-sm">
      {way ? (
        <Panel bodyClassName="flex items-center gap-3 p-4 text-[13px]">
          <Lamp status="good">You signed in with {way}.</Lamp>
          <Button size="sm" variant="secondary" className="ml-auto" onClick={() => setWay("")}>
            Sign out
          </Button>
        </Panel>
      ) : (
        <SignInCard
          title="Sign in"
          about="Orders and stock for Harbor Foods."
          providers={[
            {
              label: "Continue with a passkey",
              icon: <PikaIcon icon={KeyLeftIcon} />,
              onClick: () => setWay("a passkey"),
            },
            {
              label: "Continue with single sign-on",
              icon: <PikaIcon icon={BuildingApartmentTwoIcon} />,
              onClick: () => setWay("single sign-on"),
            },
          ]}
          onSignIn={async (_, password) => {
            await wait();
            if (password.length < 8) return { password: "This password does not fit the email." };
          }}
          onCode={async code => {
            await wait();
            if (code !== "204816") return "That code is wrong. Try 204816.";
            setWay("a code");
          }}
          onResend={() => {}}
          onForgot={() => {}}
        />
      )}
    </div>
  );
}
