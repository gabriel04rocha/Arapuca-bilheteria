"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CONFIG } from "@/lib/config";
import FormComponent from "./components/TicketInfoComponent";
import axios from "axios";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { authClient } from "../lib/auth-client";
import { User } from "better-auth";

export type submittedUserdata = {
  name: string;
  phone: string;
  email: string;
  cpf: string;
};

type TicketFormValues = {
  ticketType: "masculino" | "feminino";
};

const TICKET_OPTIONS = {
  masculino: {
    tipo: "masculino",
    lote: "1º Lote",
    preco: 6500,
  },
  feminino: {
    tipo: "feminino",
    lote: "1º Lote",
    preco: 5000,
  },
} as const;

export default function Home() {
  const [isLeaving, setIsLeaving] = useState(false);
  const [alertSwitch, setAlertSwitch] = useState(true);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [whatsappVisible, setWhatsAppVisible] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState<User>();
  const [ticketOptionSelected, setTicketOptionSelected] = useState(false);
  const [gettingPaymentLink, setGettingPaymentLink] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [userData, setUserData] = useState<submittedUserdata>({
    name: "",
    phone: "",
    email: "",
    cpf: "",
  });
  const [editState, setEditState] = useState(true);

  const {
    register,
    trigger,
    watch,
    formState: { errors },
  } = useForm<TicketFormValues>({
    defaultValues: { ticketType: undefined },
  });

  const selectedTicket = watch("ticketType");

  const handleNextTicket = async () => {
    const isValid = await trigger("ticketType");
    if (!isValid) return;

    setTicketOptionSelected(true);
  };

  const handleFormSubmit = (data: submittedUserdata) => {
    setUserData(data);
    setEditState(false);
  };

  const handleEmailVerification = async () => {
    const { data, error } = await authClient.emailOtp.sendVerificationOtp({
      email: `${user?.email}`,
      type: "email-verification",
    });

    window.location.replace("/verifique-o-email");
  };

  const handleEditClick = () => {
    setUserData({ name: "", phone: "", email: "", cpf: "" });
    setEditState(true);
  };

  async function handleEfetuarPagamento() {
    if (!selectedTicket) {
      setAlertSwitch((prev) => !prev);
      setIsAlertVisible(true);
      setAlertMessage("Selecione um tipo de ingresso antes de continuar.");
      return;
    }

    try {
      setGettingPaymentLink(true);

      const ticketInfo = TICKET_OPTIONS[selectedTicket];

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/pagamento`,
        {
          // Dados do formulário
          userName: userData.name,
          userEmail: userData.email.trim().toLowerCase(),
          userCPF: userData.cpf.replace(/\D/g, ""),
          userPhone: userData.phone,

          // Dados do ingresso selecionado
          ticketType: ticketInfo.tipo,
          ticketLote: ticketInfo.lote,
          ticketPrice: ticketInfo.preco,
        },
      );

      if (!loggedIn) {
        window.location.replace("/login?with_pending=true");
      } else {
        window.location.replace(response.data.url);
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 409) {
          setAlertSwitch((prev) => !prev);
          setIsAlertVisible(true);
          setGettingPaymentLink(false);
          setAlertMessage(
            "Já existe um ingresso cadastrado no CPF inserido. Por favor, mude o CPF.",
          );
          return;
        }

        if (
          error.response?.status === 500 &&
          error.response.data.name === "PAYMENT_LINK_CREATION_FAILED"
        ) {
          setAlertSwitch((prev) => !prev);
          setIsAlertVisible(true);
          setGettingPaymentLink(false);
          setAlertMessage("Falha ao criar o link de pagamento.");
          return;
        }

        setAlertSwitch((prev) => !prev);
        setIsAlertVisible(true);
        setGettingPaymentLink(false);
        setAlertMessage("Erro interno do servidor.");
        return;
      }
    }
  }

  useEffect(() => {
    const checkAuth = async () => {
      const { data: session } = await authClient.getSession();
      setLoggedIn(Boolean(session));
      setUser(session?.user);

      if (!session?.user.emailVerified) {
        setOpenDialog(true);
      }
    };

    checkAuth();
  }, []);

  useEffect(() => {
    if (!isAlertVisible) return;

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
  }, [alertSwitch, isAlertVisible]);

  return (
    <>
      <div className="w-full">
        {loggedIn ? (
          <div className="bg-white text-black w-full h-[50px] flex flex-row justify-between items-center pl-4 pr-4">
            <button
              onClick={async () => {
                await authClient.signOut();
                window.location.reload();
              }}
              className="text-black hover:text-white bg-white transition hover:bg-black p-2 rounded-sm"
            >
              Deslogar
            </button>
          </div>
        ) : (
          <div className="flex p-5 justify-end gap-5">
            <button
              className="bg-white text-black pl-3 pr-3 rounded-md"
              onClick={() => {
                window.location.replace("/login");
              }}
            >
              Login
            </button>
            <button
              className="bg-white text-black p-2 pl-3 pr-3 rounded-md"
              onClick={() => {
                window.location.replace("/registrar");
              }}
            >
              Registre-se
            </button>
          </div>
        )}
      </div>

      <div className="w-screen min-h-screen wrap flex gap-15 flex-col">
        <div>
          <div className="flex flex-col justify-center items-center">
            <div className="hero flex flex-col justify-center items-center m-0 p-0">
              <img
                src="/logo.webp"
                alt="Arapuca"
                className="logomarca m-0 p-0 pointer-events-none"
              />
            </div>

            <h1 className="text-white mb-10 text-[300%] md:text-[500%] font-black">
              VIRADA GROVE
            </h1>
          </div>

          <div className="stats gap-5 md:gap-10 flex flex-col md:flex-row justify-center items-center w-full">
            <div className="border rounded-md p-5 flex flex-col justify-center items-center text-center relative max-w-[360px]">
              <div className=" text-[200%] text-white">Data</div>
              <div className="font-hanson text-[195%] md:text-[300%] text-white leading-8 md:leading-10">
                {CONFIG.evento.data}
                <br />
                {CONFIG.evento.horario}
              </div>
            </div>
            <div className="slice flex flex-col justify-center items-center text-center max-w-[360px] border rounded-md p-5">
              <div className=" text-[200%] text-white-600">Local</div>
              <div className="font-hanson text-[145%] md:text-[235%] leading-5 md:leading-10">
                {CONFIG.evento.local}
              </div>
            </div>
            {/* <div className="slice flex flex-col justify-center items-center text-center">
              <div className=" text-[200%] text-red-600">Ingresso</div>
              <div className="font-hanson text-[280%] leading-10">
                {`${CONFIG.evento.valor},00`}
                <br />
                REAIS
              </div>
            </div> */}
          </div>
        </div>

        <div className="flex flex-col gap-0">
          <form className="flex flex-col gap-3">
            <div className="flex flex-col md:flex-row w-full gap-3">
              <label htmlFor="masculino" className="w-full md:w-1/2">
                <div className="p-3 w-full rounded-md bg-white">
                  <div>
                    <p className="text-black">
                      {TICKET_OPTIONS.masculino.lote}
                    </p>
                    <p className="text-[20px] text-black">Masculino</p>
                  </div>
                  <div className="p-2 bg-gray-200 rounded-sm flex flex-row justify-between items-center">
                    <p className="text-[30px] text-black">
                      R${TICKET_OPTIONS.masculino.preco / 100},00
                    </p>
                    <input
                      type="radio"
                      value="masculino"
                      className="w-[30px]"
                      id="masculino"
                      {...register("ticketType", {
                        required:
                          "Selecione um tipo de ingresso antes de continuar.",
                      })}
                    />
                  </div>
                </div>
              </label>

              <label htmlFor="feminino" className="w-full md:w-1/2">
                <div className="bg-white p-3 w-full rounded-md">
                  <div>
                    <p className="text-black">{TICKET_OPTIONS.feminino.lote}</p>
                    <p className="text-[20px] text-black">Feminino</p>
                  </div>
                  <div className="p-2 bg-gray-200 rounded-sm flex flex-row justify-between items-center">
                    <p className="text-[30px] text-black">
                      R${TICKET_OPTIONS.feminino.preco / 100},00
                    </p>
                    <input
                      type="radio"
                      value="feminino"
                      className="w-[30px]"
                      id="feminino"
                      {...register("ticketType", {
                        required:
                          "Selecione um tipo de ingresso antes de continuar.",
                      })}
                    />
                  </div>
                </div>
              </label>
            </div>

            {errors.ticketType && (
              <p className="text-sm text-red-400">
                {errors.ticketType.message}
              </p>
            )}

            <button
              type="button"
              className="action rounded-lg w-fit z-9999"
              onClick={handleNextTicket}
            >
              Próximo
            </button>
          </form>

          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-[150%]">
                  Valide seu e-mail
                </DialogTitle>
                <DialogDescription>
                  Valide seu e-mail para visualizar seus ingressos.
                </DialogDescription>
              </DialogHeader>
              <button onClick={handleEmailVerification}>Enviar código</button>
            </DialogContent>
          </Dialog>

          {ticketOptionSelected && (
            <div>
              <section className="step flex flex-col gap-10 justify-center items-center">
                <div className="border relative flex flex-col justify-center items-center gap-5 pt-6 pb-3 rounded-lg w-[100%] md:w-[50%]">
                  <h2 className="step-title font-archivo">Dados</h2>
                  <p className="font-archivo font-extralight text-center leading-5">
                    Cadastre seus dados abaixo para futura <br />
                    confirmação do seu ingresso.
                  </p>
                </div>

                <div className="flex flex-col gap-3 w-[100%]">
                  {userData.cpf && !editState && (
                    <div className="bg-white p-5 rounded-lg flex flex-row justify-between">
                      <div className="flex flex-col gap-2">
                        <h1 className="text-[25px] text-black">
                          Informações salvas:
                        </h1>
                        <div>
                          <p className="text-black">
                            Ingresso: {TICKET_OPTIONS[selectedTicket].lote} -{" "}
                            {TICKET_OPTIONS[selectedTicket].tipo} (R$
                            {TICKET_OPTIONS[selectedTicket].preco},00)
                          </p>
                          <p className="text-black">Nome: {userData.name}</p>
                          <p className="text-black">E-mail: {userData.email}</p>
                          <p className="text-black">
                            Telefone: {userData.phone}
                          </p>
                          <p className="text-black">CPF: {userData.cpf}</p>
                        </div>
                      </div>
                      <svg
                        onClick={handleEditClick}
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        fill="black"
                        className="bi bi-pencil-fill cursor-pointer"
                        viewBox="0 0 16 16"
                      >
                        <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.5.5 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11z" />
                      </svg>
                    </div>
                  )}

                  {editState && (
                    <div>
                      <FormComponent submitToParent={handleFormSubmit} />
                    </div>
                  )}
                </div>
              </section>

              {!editState && (
                <section className="flex flex-col justify-center items-center gap-5">
                  <div className="flex flex-col text-center border pl-7 pr-7 pt-7 pb-3 gap-5 rounded-lg">
                    <h2 className="step-title font-archivo">Pagamento</h2>
                    <p className="font-archivo font-extralight">
                      Clique no botão abaixo para efetuar o pagamento do
                      ingresso.
                    </p>
                  </div>
                  <div className="flex flex-col justify-center items-center gap-3">
                    <button
                      type="button"
                      className="action rounded-lg w-[100%] z-9999"
                      onClick={handleEfetuarPagamento}
                      disabled={gettingPaymentLink}
                    >
                      Efetuar pagamento
                    </button>
                    {gettingPaymentLink && (
                      <div>
                        <img
                          src="/loading-icon.gif"
                          width="30px"
                          alt="Carregando"
                        />
                      </div>
                    )}
                  </div>
                </section>
              )}
            </div>
          )}

          {isAlertVisible && (
            <Alert
              className={`
                transition-all ease-in-out duration-300 fixed bottom-[10%] left-[25%] md:left-[70%]
                ${!isLeaving ? "animate-in fade-in slide-in-from-right-2" : ""}
                ${isLeaving ? "animate-out fade-out slide-out-to-top2" : ""}
              `}
            >
              <AlertTitle>Erro!</AlertTitle>
              <AlertDescription>{alertMessage}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col gap-3 mt-5">
            <div className="w-full flex flex-row justify-center items-center">
              <div className="flex flex-row justify-center items-center w-[30%] md:w-[5%] gap-2">
                <img
                  src="/whatsapp2.png"
                  alt="WhatsApp"
                  className="min-w-0 flex-1 object-contain cursor-pointer"
                  onClick={() => setWhatsAppVisible((prev) => !prev)}
                />
                <a
                  href="https://www.instagram.com/ar4puca"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 flex-1 object-contain"
                >
                  <img src="/instagram.png" alt="Instagram" />
                </a>
              </div>
            </div>
            <div className="flex justify-center items-center">
              <div
                className={`flex flex-col gap-2 w-[60%] md:w-[15%] transition-all ease-in-out duration-300 ${
                  whatsappVisible
                    ? "opacity-0 invisible"
                    : "opacity-100 visible"
                }`}
              >
                <Button className="text-left">
                  <a
                    href="https://api.whatsapp.com/send?phone=5561982403742&text=Estou com problemas para efetuar o pagamento do ingresso."
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Falar com Gabriel (Desenvolvedor)
                  </a>
                </Button>
                <Button className="text-left">
                  <a
                    href="https://api.whatsapp.com/send?phone=5561985338332&text=Estou com problemas para efetuar o pagamento do ingresso."
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Falar com Daniel (Organizador)
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>

        <footer>Grove Eventos, bilheteria online</footer>
      </div>
    </>
  );
}
