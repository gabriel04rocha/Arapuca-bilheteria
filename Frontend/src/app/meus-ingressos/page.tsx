"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { authClient } from "@/src/lib/auth-client";
import {
  Alert,
  AlertAction,
  AlertTitle,
  AlertDescription,
} from "@/components/ui/alert";
import Loading from "../components/loading";
import QRcode from "qrcode";

type userTickets = {
  ticket_status: "VALID" | "CANCELLED" | "USED" | "EXPIRED";
  confirmation_id: string;
  invoice: {
    selected_ticket_type: string;
  };
};

export default function myTicketsPage() {
  const [alertSwitch, setAlertSwitch] = useState(false);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [userTickets, setUserTickets] = useState<userTickets[]>([]);
  const [userCodes, setUserCodes] = useState<String[]>();
  const [isLeaving, setIsLeaving] = useState(false);
  const [alertType, setAlertType] = useState<
    "destructive" | "default" | null | undefined
  >(null);

  function triggerAlert(
    alertMessage: string,
    type: "destructive" | "default" | null | undefined,
  ) {
    setAlertType(type);
    setIsAlertVisible(true);
    setErrorMessage(alertMessage);
    setAlertSwitch(!alertSwitch);
  }

  useEffect(() => {
    const checkAuth = async () => {
      const userSession = await authClient.getSession();

      if (!userSession || userSession.data?.user.role !== "admin") {
        window.location.replace("/");
        return;
      }

      setLoading(false);

      return userSession;
    };

    const fetchUserTickets = async () => {
      const userSession = await checkAuth();

      try {
        const tickets = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/user-tickets?userId=${userSession?.data?.user.id}`,
          { withCredentials: true },
        );

        setUserTickets(tickets.data);

        const userCodesList: String[] = [];

        for (let ticket of tickets.data) {
          await QRcode.toDataURL(ticket.confirmation_id).then((data) =>
            userCodesList.push(data),
          );
        }

        setUserCodes(userCodesList);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          switch (error.name) {
            case "TICKETS_NOT_FOUND":
              console.log("erro tickets");
              break;
            case "INTERNAL_SERVER_ERROR":
              console.log("erro internal");
              break;
          }
        }
      }
    };

    fetchUserTickets();
  }, []);

  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setIsLeaving(true);
    }, 5000);

    const removeTimer = setTimeout(() => {
      setIsAlertVisible(false);
    }, 5300);

    const clearState = setTimeout(() => {
      setIsLeaving(false);
    }, 5350);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
      clearTimeout(clearState);
    };
  }, [alertSwitch]);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="flex gap-6 flex-col items-center justify-center">
      <div className="w-[90% flex items-center justify-center">
        <div className="flex gap-10 flex-col p-6">
          <div className="w-[25%]">
            <img src="logo.png" alt="" />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-5 w-[90%]">
        <div>
          <p className="text-white text-[50px] text-center">Meus Ingressos</p>
        </div>
        <div className="flex flex-col justify-center items-center gap-5 w-full">
          {userTickets?.map((ticket, index) => {
            return (
              <div className="bg-white rounded-lg p-6 gap-3">
                <div className="flex flex-col justify-center items-center">
                  <img src="logo.png" alt="" className="w-[40%]" />
                  <p className="text-center text-[300%] text-black">
                    Virada Grove
                  </p>
                </div>
                <div className="flex flex-col justify-center items-center gap-3">
                  <p className="text-center text-[150%] text-black">
                    {ticket.invoice.selected_ticket_type}
                  </p>
                  <div className="flex flex-col justify-center items-center">
                    <img src={userCodes?.[index].toString()} alt="" />
                    <p className="text-[160%] text-black">
                      {ticket.confirmation_id}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {isAlertVisible && (
        <Alert
          className={`
              transition-all ease-in-out duration-300 fixed bottom-[10%] left-[25%] md:left-[70%] z-999
              ${!isLeaving ? " animate-in fade-in slide-in-from-right-2" : ""}
              ${isLeaving ? " animate-out fade-out slide-out-to-top2" : ""}
              `}
          variant={alertType}
        >
          <AlertTitle>
            {alertType == "destructive" ? "Erro!" : "Sucesso!"}
          </AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
