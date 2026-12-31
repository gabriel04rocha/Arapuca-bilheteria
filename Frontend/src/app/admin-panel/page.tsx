"use client";

import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import {
  useForm,
  SubmitHandler,
  Controller,
  useFieldArray,
} from "react-hook-form";
import { useEffect, useState } from "react";
import {
  Select,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectContent,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { authClient } from "@/src/lib/auth-client";

type SpecialTypeInputs = {
  name: string;
  slug: string;
  description: string;
  discount: number;
};

type VoucherTicketInput = {
  specialTypeSelected: string;
  voucherQuantity: number;
};

type complimentaryTicketInfo = {
  name: string;
  phoneNumber: string;
  cpf: string;
  email: string;
};

type complimentaryFormValues = {
  tickets: complimentaryTicketInfo[];
};

export default function AdminPanel() {
  const [checked, setChecked] = useState(false);
  const [specialTicketList, setSpecialTicketList] = useState<
    SpecialTypeInputs[]
  >([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SpecialTypeInputs>();

  const {
    control: voucherControl,
    handleSubmit: voucherHandleSubmit,
    formState: { errors: voucherErrors },
  } = useForm<VoucherTicketInput>();

  const {
    register: complimentaryRegister,
    handleSubmit: complimentaryHandleSubmit,
    control: complimentaryControl,
    formState: { errors: complimentaryErrors },
  } = useForm<complimentaryFormValues>({
    defaultValues: {
      tickets: [{ name: "", email: "", phoneNumber: "", cpf: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: complimentaryControl,
    name: "tickets",
  });

  const specialTypesOnSubmit: SubmitHandler<SpecialTypeInputs> = async (
    data,
  ) => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/create-special-ticket`,
        {
          name: data.name,
          slug: data.slug,
          description: data.description,
          discount: data.discount,
        },
        {
          withCredentials: true,
        },
      );
      console.log(response);
    } catch (error) {} // {{ VERIFICAR }} implementar tratamento de erros
  };

  const voucherTicketOnSubmit: SubmitHandler<VoucherTicketInput> = async (
    data,
  ) => {
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/create-vouchers`,
        {
          selected: data.specialTypeSelected,
          voucherQuantity: data.voucherQuantity,
        },
        { withCredentials: true },
      );
    } catch (error) {} // {{ VERIFICAR }} implementar tratamento de erros
  };

  const onSubmitComplimentary: SubmitHandler<complimentaryFormValues> = async (
    data,
  ) => {
    console.log(data);
  };

  useEffect(() => {
    async function checkAuth() {
      const userSession = await authClient.getSession();

      if (!userSession.data?.user) {
        window.location.replace("/");
        return;
      }

      if (userSession.data?.user.role !== "admin") {
        window.location.replace("/");
        return;
      }
    }

    async function getSpecialTicketTypes() {
      await checkAuth();
      try {
        const data = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/all-special-ticket-types`,
          { withCredentials: true },
        );

        setSpecialTicketList(data.data);
      } catch (error) {
        console.log(error);
      }
    }

    getSpecialTicketTypes();
  }, []);

  return (
    <div className="p-5">
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-[200%]">
            Cadastrar novo tipo de ingresso especial
          </h1>
          <form onSubmit={handleSubmit(specialTypesOnSubmit)}>
            <Field>
              <FieldLabel>Nome</FieldLabel>
              <Input
                type="text"
                {...register("name", {
                  required: "Este campo é necessário.",
                })}
              />
            </Field>
            <Field>
              <FieldLabel>Slug</FieldLabel>
              <Input
                type="text"
                {...register("slug", {
                  required: "Este campo é necessário.",
                })}
              />
            </Field>
            <Field>
              <FieldLabel>Descrição</FieldLabel>
              <Input
                type="text"
                {...register("description", {
                  required: "Este campo é necessário.",
                })}
              />
            </Field>
            <Field>
              <FieldLabel>Este tipo de ingresso terá desconto?</FieldLabel>
              <Input
                type="checkbox"
                onChange={(data) => setChecked(data.target.checked)}
              />
              {checked && (
                <>
                  <FieldLabel>Desconto</FieldLabel>
                  <Input
                    type="number"
                    max="100"
                    {...register("discount", {
                      required: "Este campo é necessário.",
                    })}
                  />
                </>
              )}
            </Field>
            <Button type="submit">Enviar</Button>
          </form>
        </div>
        <div>
          <form onSubmit={voucherHandleSubmit(voucherTicketOnSubmit)}>
            <Controller
              name="specialTypeSelected"
              control={voucherControl}
              rules={{
                required: true,
              }}
              render={({ field, fieldState }) => (
                <Field
                  className="flex flex-col gap-1"
                  data-invalid={fieldState.invalid}
                >
                  <FieldLabel className="text-[16px]">
                    Selecione o tipo de ingresso para gerar uma cortesia
                  </FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="admin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {specialTicketList.map((item) => {
                          return (
                            <SelectItem key={item.slug} value={item.slug}>
                              {item.name}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="voucherQuantity"
              control={voucherControl}
              rules={{
                required: true,
              }}
              render={({ field, fieldState }) => (
                <Field
                  className="flex flex-col gap-1"
                  data-invalid={fieldState.invalid}
                >
                  <FieldLabel className="text-[16px]">
                    Quantos vouchers você quer gerar para esse tipo de ingresso?
                  </FieldLabel>
                  <Input
                    type="number"
                    min={1}
                    name={field.name}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Field>
              <FieldLabel>Gerar cortesias nomeadas</FieldLabel>
              <Input
                type="checkbox"
                onChange={(data) => setChecked(data.target.checked)}
              />
            </Field>
            <Button type="submit">Gerar cortesia</Button>
          </form>

          <form
            onSubmit={complimentaryHandleSubmit(onSubmitComplimentary)}
            className="flex flex-col gap-4"
          >
            {fields.map((field, index) => {
              // {{ VERIFICAR }} Os campos ficam disponíveis para edição sempre, até o usuário clicar em enviar. Deve ser possível salvar e trancar os campos individualmente.
              const ticketErrors = complimentaryErrors.tickets?.[index];

              return (
                <div key={field.id}>
                  <div className="flex flex-row gap-3">
                    <span>Titular #{index + 1}</span>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => remove(index)}
                      >
                        Remover
                      </Button>
                    )}
                  </div>
                  <Field>
                    <FieldLabel>Nome</FieldLabel>
                    <Input
                      type="text"
                      {...complimentaryRegister(`tickets.${index}.name`, {
                        required: "Este campo é necessário!",
                      })}
                      placeholder="Nome do proprietário da cortesia"
                    />
                  </Field>
                  {ticketErrors?.name && (
                    <span>{ticketErrors.name.message}</span>
                  )}
                  <Field>
                    <FieldLabel>E-mail</FieldLabel>
                    <Input
                      type="text"
                      {...complimentaryRegister(`tickets.${index}.email`, {
                        required: "Este campo é necessário!",
                      })}
                      placeholder="Email do proprietário da cortesia"
                    />
                  </Field>
                  {ticketErrors?.email && (
                    <span>{ticketErrors.email.message}</span>
                  )}
                  <Field>
                    <FieldLabel>CPF</FieldLabel>
                    <Input
                      type="text"
                      {...complimentaryRegister(`tickets.${index}.cpf`, {
                        required: "Este campo é necessário!",
                      })}
                      placeholder="CPF do proprietário da cortesia"
                    />
                  </Field>
                  {ticketErrors?.email && (
                    <span>{ticketErrors.email.message}</span>
                  )}
                  <Field>
                    <FieldLabel>Número de telefone</FieldLabel>
                    <Input
                      type="text"
                      {...complimentaryRegister(
                        `tickets.${index}.phoneNumber`,
                        {
                          required: "Este campo é necessário!",
                        },
                      )}
                      placeholder="Número do proprietário da cortesia"
                    />
                  </Field>
                  {ticketErrors?.phoneNumber && (
                    <span>{ticketErrors.phoneNumber.message}</span>
                  )}
                </div>
              );
            })}

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  append({ name: "", email: "", phoneNumber: "", cpf: "" })
                }
                className="text-black"
              >
                Adicionar mais um titular
              </Button>
            </div>
            <Button type="submit">Enviar</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
