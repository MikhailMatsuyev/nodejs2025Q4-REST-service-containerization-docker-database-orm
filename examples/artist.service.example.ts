import { Injectable, NotFoundException } from '@nestjs/common';
import {PrismaService} from "../src/prisma/prisma.service";
import {CreateArtistDto, UpdateArtistDto} from "../src/artist/dto/artist.dto";
import {IArtist} from "../src/artist/interfaces/artist.interface";

@Injectable()
export class ArtistService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createArtistDto: CreateArtistDto): Promise<IArtist> {
    const artist = await this.prisma.artist.create({
      data: createArtistDto,
    });

    return this.formatResponse(artist);
  }

  async findAll(): Promise<IArtist[]> {
    const artists = await this.prisma.artist.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    return artists.map((artist) => this.formatResponse(artist));
  }

  async findOne(id: string): Promise<IArtist> {
    const artist = await this.prisma.artist.findUnique({
      where: { id },
    });

    if (!artist) {
      throw new NotFoundException(`Artist with id ${id} not found`);
    }

    return this.formatResponse(artist);
  }

  async update(id: string, updateArtistDto: UpdateArtistDto): Promise<IArtist> {
    const artist = await this.prisma.artist.findUnique({
      where: { id },
    });

    if (!artist) {
      throw new NotFoundException(`Artist with id ${id} not found`);
    }

    const updatedArtist = await this.prisma.artist.update({
      where: { id },
      data: updateArtistDto,
    });

    return this.formatResponse(updatedArtist);
  }

  async remove(id: string): Promise<void> {
    const artist = await this.prisma.artist.findUnique({
      where: { id },
    });

    if (!artist) {
      throw new NotFoundException(`Artist with id ${id} not found`);
    }

    // При удалении артиста:
    // 1. В Album и Track artistId станет NULL (onDelete: SetNull в schema)
    // 2. Записи в FavoriteArtist будут удалены (onDelete: Cascade в schema)
    await this.prisma.artist.delete({
      where: { id },
    });
  }

  private formatResponse(artist: any): IArtist {
    return {
      id: artist.id,
      name: artist.name,
      grammy: artist.grammy,
    };
  }
}
