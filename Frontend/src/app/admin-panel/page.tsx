"use client";

import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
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

type SpecialTypeInputs = {
  name: string;
  slug: string;
  description: string;
  discount: number;
};

type ComplimentaryTicketInput = {
  specialTypeSelected: string;
};

export default function AdminPanel() {
  const [checked, setChecked] = useState(false);
  const [isComplimentary, setIsComplimentary] = useState(false);
  const [complimentaryList, setComplimentaryList] = useState<
    SpecialTypeInputs[]
  >([]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<SpecialTypeInputs>();

  const {
    register: complimentaryRegister,
    handleSubmit: complimentaryHandleSubmit,
    control: complimentaryControl,
    formState: { errors: complimentaryErrors },
  } = useForm<ComplimentaryTicketInput>();

  const specialTypesOnSubmit: SubmitHandler<SpecialTypeInputs> = (data) => {
    try {
      const response = axios.post(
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
    } catch (error) {}
  };

  const complimentaryTicketOnSubmit: SubmitHandler<ComplimentaryTicketInput> = (
    data,
  ) => {
    try {
      const response = axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/create-complimentary-ticket`,
        {
          selected: data.specialTypeSelected,
        },
        { withCredentials: true },
      );
    } catch (error) {}
  };

  useEffect(() => {
    async function getComplimentaryTypes() {
      try {
        const data = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/all-complimentary-types`,
          { withCredentials: true },
        );

        setComplimentaryList(data.data);

        getComplimentaryTypes;
      } catch (error) {
        console.log(error);
      }
    }

    getComplimentaryTypes();
  }, []);

  return (
    <div className="p-5">
      <div>
        <h1 className="text-[200%]">
          Cadastrar novo tipo de ingresso especial
        </h1>
        <div>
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
                disabled={isComplimentary}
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
          <form>
            <Controller
              name="specialTypeSelected"
              control={complimentaryControl}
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
                        {complimentaryList.map((item) => {
                          return (
                            <SelectItem value={item.slug}>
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
            <Button type="submit">Gerar cortesia</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
