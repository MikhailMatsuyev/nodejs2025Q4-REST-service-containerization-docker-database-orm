import { Injectable, NotFoundException } from '@nestjs/common';
import { IArtist } from './interfaces/artist.interface';
import { CreateArtistDto, UpdateArtistDto } from './dto/artist.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ArtistService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly selectFields = {
    id: true,
    name: true,
    grammy: true,
  };

  async findAll(): Promise<IArtist[]> {
    const artists = await this.prisma.artist.findMany({
      select: this.selectFields,
      orderBy: {
        createdAt: 'desc',
      },
    });
    return artists;
  }

  async findOne(id: string): Promise<IArtist> {
    const artist = await this.prisma.artist.findUnique({
      where: { id },
      select: this.selectFields,
    });

    if (!artist) {
      throw new NotFoundException('Artist not found');
    }

    return artist;
  }

  async create(dto: CreateArtistDto): Promise<IArtist> {
    const artist = await this.prisma.artist.create({
      data: {
        name: dto.name,
        grammy: dto.grammy,
      },
      select: this.selectFields,
    });

    return artist;
  }

  async update(id: string, dto: UpdateArtistDto): Promise<IArtist> {
    const artist = await this.prisma.artist.findUnique({
      where: { id },
    });

    if (!artist) {
      throw new NotFoundException('Artist not found');
    }

    const updatedArtist = await this.prisma.artist.update({
      where: { id },
      data: {
        name: dto.name,
        grammy: dto.grammy,
      },
      select: this.selectFields,
    });

    return updatedArtist;
  }

  async remove(id: string): Promise<void> {
    const artist = await this.prisma.artist.findUnique({
      where: { id },
    });

    if (!artist) {
      throw new NotFoundException('Artist not found');
    }

    // Каскадное удаление: обнулить artistId в альбомах и треках
    await this.prisma.album.updateMany({
      where: { artistId: id },
      data: { artistId: null },
    });

    await this.prisma.track.updateMany({
      where: { artistId: id },
      data: { artistId: null },
    });

    await this.prisma.artist.delete({
      where: { id },
    });
  }
}
